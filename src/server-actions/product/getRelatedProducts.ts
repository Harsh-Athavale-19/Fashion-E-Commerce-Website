import { prisma } from "@/database/db";
import type { Category, ProductType } from "@/generated/prisma/enums";

const LIMIT = 4;

/** Same category + type first, then more from the same category to fill the row. */
export async function getRelatedProducts(
  productId: string,
  category: Category,
  productType: ProductType,
) {
  try {
    const include = {
      images: {
        take: 1,
        orderBy: [{ position: "asc" as const }, { createdAt: "asc" as const }],
      },
    };

    const sameType = await prisma.product.findMany({
      where: { archivedAt: null, id: { not: productId }, category, productType },
      take: LIMIT,
      include,
      orderBy: { createdAt: "desc" },
    });

    let products = sameType;
    if (products.length < LIMIT) {
      const more = await prisma.product.findMany({
        where: {
          archivedAt: null,
          category,
          id: { notIn: [productId, ...products.map((p) => p.id)] },
        },
        take: LIMIT - products.length,
        include,
        orderBy: { createdAt: "desc" },
      });
      products = [...products, ...more];
    }

    return products.map((p) => ({ ...p, price: Number(p.price) }));
  } catch (error) {
    console.error("Failed to fetch related products:", error);
    return [];
  }
}
