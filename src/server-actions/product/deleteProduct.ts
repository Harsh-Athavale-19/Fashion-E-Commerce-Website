"use server";
import { prisma } from "@/database/db";
import cloudinary from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "../auth/require-admin";

function revalidateStore() {
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");
}

export async function deleteProduct(productId: string) {
  // Outside try/catch: redirect() works by throwing.
  await requireAdmin();

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { images: true, _count: { select: { orderItems: true } } },
    });

    if (!product) {
      return { success: false, message: "Product not found." };
    }

    // Already bought by someone -> a hard delete would break order history
    // (and the database blocks it). Archive instead: hidden from the store only.
    if (product._count.orderItems > 0) {
      await prisma.product.update({
        where: { id: productId },
        data: { archivedAt: new Date(), bestSeller: false },
      });
      revalidateStore();
      return {
        success: true,
        message:
          "This product has past orders, so it was archived (hidden from the store) instead of deleted.",
      };
    }

    // Never ordered: delete the DB row FIRST. If that fails we still have the
    // images; if image cleanup fails afterwards it is only a leftover file.
    await prisma.product.delete({ where: { id: productId } });

    const results = await Promise.allSettled(
      product.images.map((image) => cloudinary.uploader.destroy(image.publicId)),
    );
    results.forEach((r) => {
      if (r.status === "rejected") console.error("Cloudinary cleanup failed:", r.reason);
    });

    revalidateStore();
    return { success: true, message: "Product deleted successfully." };
  } catch (error) {
    console.error("Failed to delete product:", error);
    return { success: false, message: "Failed to delete product." };
  }
}

export async function restoreProduct(productId: string) {
  await requireAdmin();

  try {
    await prisma.product.update({
      where: { id: productId },
      data: { archivedAt: null },
    });
    revalidateStore();
    return { success: true, message: "Product restored to the store." };
  } catch (error) {
    console.error("Failed to restore product:", error);
    return { success: false, message: "Failed to restore product." };
  }
}
