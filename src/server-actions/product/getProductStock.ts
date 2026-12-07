import { prisma } from "@/database/db";
import { requireAdmin } from "../auth/require-admin";

export async function getProductStock(productId: string) {
  await requireAdmin();

  try {
    return await prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        archivedAt: true,
        sizes: { orderBy: { createdAt: "asc" }, select: { size: true } },
        colors: { orderBy: { createdAt: "asc" }, select: { name: true, value: true } },
        variants: { select: { id: true, size: true, color: true, stock: true } },
      },
    });
  } catch (error) {
    console.error("Failed to load product stock:", error);
    return null;
  }
}
