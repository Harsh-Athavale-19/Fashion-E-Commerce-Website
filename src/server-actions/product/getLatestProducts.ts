import { prisma } from "@/database/db";

export async function getLatestProducts() {
  try {
    const products = await prisma.product.findMany({
      where: { archivedAt: null },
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
    console.error("Failed to fetch latest products:", error);
    return [];
  }
}
