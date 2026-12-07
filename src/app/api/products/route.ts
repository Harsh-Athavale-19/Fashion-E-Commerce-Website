import { prisma } from "@/database/db";
import type { Size } from "@/generated/prisma/enums";
import cloudinary from "@/lib/cloudinary";
import {
  checkImageFiles,
  MAX_IMAGES,
  parseJson,
  readProductFields,
} from "@/lib/validations/product";
import { variantKey } from "@/lib/variants";
import { getAdminStatus } from "@/server-actions/auth/require-admin";
import { uploadImages } from "@/services/uploadImages";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

const variantsSchema = z.array(
  z.object({
    size: z.string().min(1),
    color: z.string().min(1),
    stock: z
      .number()
      .int("Stock must be a whole number.")
      .min(0, "Stock can't be negative.")
      .max(100000),
  }),
);

function fail(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request: Request) {
  // 401/403 JSON, not a redirect (a redirect would hand the browser an HTML page).
  const adminStatus = await getAdminStatus();
  if (adminStatus === "unauthenticated") return fail("Please sign in.", 401);
  if (adminStatus === "forbidden") return fail("Admins only.", 403);

  let uploaded: { imageUrl: string; publicId: string }[] = [];

  try {
    const formData = await request.formData();

    // ---- validate EVERYTHING before spending an upload ----
    const fields = readProductFields(formData);
    if (!fields.ok) return fail(fields.message);
    const data = fields.data;

    const variantsParsed = variantsSchema.safeParse(
      parseJson(formData.get("variants")) ?? [],
    );
    if (!variantsParsed.success) {
      return fail(variantsParsed.error.issues[0]?.message ?? "Invalid stock values.");
    }

    // Variants must cover exactly sizes x colors: no unknown, no duplicates.
    const stockByKey = new Map<string, number>();
    for (const v of variantsParsed.data) {
      const key = variantKey(v.size, v.color);
      if (stockByKey.has(key)) return fail("Duplicate stock entry.");
      stockByKey.set(key, v.stock);
    }
    const colorNames = data.colors.map((c) => c.name);
    const expected = data.sizes.flatMap((size) =>
      colorNames.map((color) => ({ size, color })),
    );
    const expectedKeys = new Set(expected.map((e) => variantKey(e.size, e.color)));
    for (const key of stockByKey.keys()) {
      if (!expectedKeys.has(key)) return fail("Stock entered for an unselected size or color.");
    }
    const variants = expected.map((e) => ({
      size: e.size as Size,
      color: e.color,
      stock: stockByKey.get(variantKey(e.size, e.color)) ?? 0,
    }));

    const images = formData.getAll("images").filter((f): f is File => f instanceof File);
    if (images.length < 1 || images.length > MAX_IMAGES) {
      return fail(`Please upload between 1 and ${MAX_IMAGES} images.`);
    }
    const imageError = checkImageFiles(images);
    if (imageError) return fail(imageError);

    // ---- upload, then save; if saving fails, remove what we uploaded ----
    uploaded = await uploadImages(images);

    const product = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        hsnCode: data.hsnCode ?? null,
        category: data.category,
        productType: data.productType,
        bestSeller: data.bestSeller,
        images: {
          create: uploaded.map((image, index) => ({
            imageUrl: image.imageUrl,
            publicId: image.publicId,
            position: index,
          })),
        },
        sizes: { create: data.sizes.map((size) => ({ size })) },
        colors: { create: data.colors.map((c) => ({ name: c.name, value: c.value })) },
        variants: { create: variants },
      },
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin/products");

    return NextResponse.json(
      { success: true, message: "Product created successfully.", productId: product.id },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);

    // Don't leave orphaned files in Cloudinary.
    await Promise.allSettled(
      uploaded.map((image) => cloudinary.uploader.destroy(image.publicId)),
    );

    return fail("Something went wrong", 500);
  }
}
