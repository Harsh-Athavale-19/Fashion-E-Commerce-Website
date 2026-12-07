import { prisma } from "@/database/db";
import type { Size } from "@/generated/prisma/enums";
import cloudinary from "@/lib/cloudinary";
import { diffProductOptions, missingVariantCombos } from "@/lib/product-diff";
import {
  checkImageFiles,
  MAX_IMAGES,
  readProductFields,
} from "@/lib/validations/product";
import { getAdminStatus } from "@/server-actions/auth/require-admin";
import { uploadImages } from "@/services/uploadImages";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

function fail(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

const listNames = (names: string[]) => names.map((n) => `"${n}"`).join(", ");

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ productId: string }> },
) {
  const adminStatus = await getAdminStatus();
  if (adminStatus === "unauthenticated") return fail("Please sign in.", 401);
  if (adminStatus === "forbidden") return fail("Admins only.", 403);

  const { productId } = await params;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      images: true,
      sizes: true,
      colors: true,
      variants: { select: { size: true, color: true } },
    },
  });
  if (!product) return fail("Product not found.", 404);

  let uploaded: { imageUrl: string; publicId: string }[] = [];

  try {
    const formData = await request.formData();

    // ---------- 1. validate EVERYTHING before any upload or DB change ----------
    const fields = readProductFields(formData);
    if (!fields.ok) return fail(fields.message);
    const data = fields.data;

    // Images: which existing ones stay (in the order the admin chose) + new files.
    const keepIds = formData
      .getAll("keepImageIds")
      .filter((v): v is string => typeof v === "string");
    if (new Set(keepIds).size !== keepIds.length) return fail("Duplicate image.");

    const existingIds = new Set(product.images.map((i) => i.id));
    if (keepIds.some((id) => !existingIds.has(id))) return fail("Unknown image.");

    const newFiles = formData.getAll("newImages").filter((f): f is File => f instanceof File);
    const totalImages = keepIds.length + newFiles.length;
    if (totalImages < 1 || totalImages > MAX_IMAGES) {
      return fail(`A product needs between 1 and ${MAX_IMAGES} images.`);
    }
    const imageError = checkImageFiles(newFiles);
    if (imageError) return fail(imageError);

    // Sizes / colors: what is added, removed, recolored?
    const diff = diffProductOptions(
      { sizes: product.sizes.map((s) => s.size), colors: product.colors },
      { sizes: data.sizes, colors: data.colors },
    );

    // A size/color that customers already bought can't be deleted: set stock 0.
    if (diff.removedSizes.length > 0 || diff.removedColors.length > 0) {
      const ordered = await prisma.orderItem.findMany({
        where: {
          productId,
          OR: [
            { size: { in: diff.removedSizes } },
            { color: { in: diff.removedColors } },
          ],
        },
        select: { size: true, color: true },
        distinct: ["size", "color"],
      });

      const blockedSizes = diff.removedSizes.filter((s) => ordered.some((o) => o.size === s));
      const blockedColors = diff.removedColors.filter((c) => ordered.some((o) => o.color === c));

      if (blockedSizes.length > 0 || blockedColors.length > 0) {
        const what = [
          ...(blockedSizes.length ? [`size ${listNames(blockedSizes)}`] : []),
          ...(blockedColors.length ? [`color ${listNames(blockedColors)}`] : []),
        ].join(" and ");
        return fail(
          `Can't remove ${what}: customers have already ordered it. Keep it selected and set its stock to 0 instead.`,
          409,
        );
      }
    }

    // ---------- 2. upload new images (nothing in the DB has changed yet) ----------
    uploaded = newFiles.length > 0 ? await uploadImages(newFiles) : [];
    const removedImages = product.images.filter((i) => !keepIds.includes(i.id));
    const colorNames = data.colors.map((c) => c.name);

    // ---------- 3. ONE transaction: everything changes together or not at all ----------
    const { addedVariants } = await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: productId },
        data: {
          name: data.name,
          description: data.description,
          price: data.price,
          hsnCode: data.hsnCode ?? null,
          category: data.category,
          productType: data.productType,
          bestSeller: data.bestSeller,
        },
      });

      // images: delete removed, store the chosen order, append the new ones
      if (removedImages.length > 0) {
        await tx.productImage.deleteMany({
          where: { id: { in: removedImages.map((i) => i.id) }, productId },
        });
      }
      for (const [position, id] of keepIds.entries()) {
        await tx.productImage.update({ where: { id }, data: { position } });
      }
      if (uploaded.length > 0) {
        await tx.productImage.createMany({
          data: uploaded.map((image, i) => ({
            imageUrl: image.imageUrl,
            publicId: image.publicId,
            productId,
            position: keepIds.length + i,
          })),
        });
      }

      // sizes
      if (diff.removedSizes.length > 0) {
        await tx.productSize.deleteMany({
          where: { productId, size: { in: diff.removedSizes as Size[] } },
        });
      }
      if (diff.addedSizes.length > 0) {
        await tx.productSize.createMany({
          data: diff.addedSizes.map((size) => ({ size: size as Size, productId })),
        });
      }

      // colors
      if (diff.removedColors.length > 0) {
        await tx.productColor.deleteMany({
          where: { productId, name: { in: diff.removedColors } },
        });
      }
      if (diff.addedColors.length > 0) {
        await tx.productColor.createMany({
          data: diff.addedColors.map((c) => ({ name: c.name, value: c.value, productId })),
        });
      }
      for (const color of diff.recoloredColors) {
        await tx.productColor.updateMany({
          where: { productId, name: color.name },
          data: { value: color.value },
        });
      }

      // variants: drop those of removed sizes/colors, add the new combinations
      if (diff.removedSizes.length > 0 || diff.removedColors.length > 0) {
        await tx.productVariant.deleteMany({
          where: {
            productId,
            OR: [
              { size: { in: diff.removedSizes as Size[] } },
              { color: { in: diff.removedColors } },
            ],
          },
        });
      }

      const existing = await tx.productVariant.findMany({
        where: { productId },
        select: { size: true, color: true },
      });
      const missing = missingVariantCombos(existing, data.sizes, colorNames);
      if (missing.length > 0) {
        await tx.productVariant.createMany({
          data: missing.map((m) => ({
            productId,
            size: m.size as Size,
            color: m.color,
            stock: 0, // admin sets the real number on the Stock page
          })),
          skipDuplicates: true,
        });
      }

      return { addedVariants: missing.length };
    });

    // ---------- 4. DB is saved; removed images are now just leftover files ----------
    const cleanup = await Promise.allSettled(
      removedImages.map((image) => cloudinary.uploader.destroy(image.publicId)),
    );
    cleanup.forEach((r) => {
      if (r.status === "rejected") console.error("Cloudinary cleanup failed:", r.reason);
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/admin/products");

    return NextResponse.json({
      success: true,
      message: "Product updated successfully.",
      productId,
      addedVariants,
    });
  } catch (error) {
    console.error(error);

    // The transaction rolled back (or never ran): remove files we just uploaded.
    await Promise.allSettled(
      uploaded.map((image) => cloudinary.uploader.destroy(image.publicId)),
    );

    return fail("Something went wrong", 500);
  }
}
