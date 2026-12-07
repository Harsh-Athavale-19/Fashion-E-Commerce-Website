import { prisma } from "@/database/db";

export async function getProduct(productId: string) {
  try {
    const product = await prisma.product.findUnique({
      where: {
        id: productId,
        archivedAt: null,
      },
      include: {
        images: {
          orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        },

        sizes: {
          orderBy: {
            createdAt: "asc",
          },
        },

        colors: {
          orderBy: {
            createdAt: "asc",
          },
        },

        variants: {
          select: { size: true, color: true, stock: true },
        },
      },
    });
    if (!product) {
      return null;
    }

    return {
      ...product,
      price: Number(product.price),
    };
  } catch (error) {
    console.error("Failed to fetch product:", error);
    return null;
  }
}
