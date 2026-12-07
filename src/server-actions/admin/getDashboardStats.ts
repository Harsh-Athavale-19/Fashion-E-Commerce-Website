import { prisma } from "@/database/db";
import { requireAdmin } from "../auth/require-admin";

export async function getDashboardStats() {
  await requireAdmin();

  try {
    const [totalUsers, totalProducts, totalOrders] = await prisma.$transaction([
      prisma.user.count(),
      prisma.product.count({ where: { archivedAt: null } }),
      prisma.order.count(),
    ]);

    return { totalUsers, totalProducts, totalOrders };
  } catch (error) {
    console.error(error);
    return { totalUsers: 0, totalProducts: 0, totalOrders: 0 };
  }
}
