import { prisma } from "@/database/db";
import { requireAdmin } from "../auth/require-admin";

export async function getProducts() {
  await requireAdmin();

  try {
    const products = await prisma.product.findMany({
      include: {
        images: {
          take: 1,
          orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        },
        variants: { select: { stock: true } },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return products.map(({ variants, ...product }) => ({
      ...product,
      totalStock: variants.reduce((sum, v) => sum + v.stock, 0),
    }));
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return [];
  }
}
