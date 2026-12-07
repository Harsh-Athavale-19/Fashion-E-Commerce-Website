import { OrderStatus } from "@/generated/prisma/enums";

/**
 * Allowed order status changes. Shared by the server action (enforces it) and
 * the admin dropdown (only offers valid choices).
 * Once an order has shipped it cannot be cancelled; DELIVERED/CANCELLED are final.
 */
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
  [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};
