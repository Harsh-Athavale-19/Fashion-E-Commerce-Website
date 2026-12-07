import { prisma } from "@/database/db";
import { requireAdmin } from "../auth/require-admin";

export async function getProductForEdit(productId: string) {
  await requireAdmin();

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        images: { orderBy: [{ position: "asc" }, { createdAt: "asc" }] },
        sizes: { orderBy: { createdAt: "asc" } },
        colors: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!product) return null;

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      hsnCode: product.hsnCode ?? "",
      category: product.category,
      productType: product.productType,
      bestSeller: product.bestSeller,
      archived: product.archivedAt !== null,
      images: product.images.map((i) => ({ id: i.id, imageUrl: i.imageUrl })),
      sizes: product.sizes.map((s) => s.size),
      colors: product.colors.map((c) => ({ name: c.name, value: c.value })),
    };
  } catch (error) {
    console.error("Failed to load product for edit:", error);
    return null;
  }
}
