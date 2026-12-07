import { prisma } from "@/database/db";

export async function getBestSellerProducts() {
  try {
    const products = await prisma.product.findMany({
      where: {
        bestSeller: true,
        archivedAt: null,
      },
      take: 10,
      include: {
        images: {
          take: 1,
          orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return products.map((product) => ({
      ...product,
      price: Number(product.price),
    }));
  } catch (error) {
    console.error("Failed to fetch best seller products:", error);
    return [];
  }
}
