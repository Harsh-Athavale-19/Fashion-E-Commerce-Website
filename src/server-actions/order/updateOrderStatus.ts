"use server";
import { prisma } from "@/database/db";
import type { Prisma } from "@/generated/prisma/client";
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  type Size,
} from "@/generated/prisma/enums";
import { ALLOWED_TRANSITIONS } from "@/lib/order-status";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "../auth/require-admin";

const updateOrderStatusSchema = z.object({
  orderId: z.number().int().positive(),
  status: z.enum(OrderStatus),
});

interface UpdateOrderStatusProps {
  orderId: number;
  status: OrderStatus;
}

export async function updateOrderStatus(input: UpdateOrderStatusProps) {
  // Outside try/catch: redirect() works by throwing and would be swallowed.
  await requireAdmin();

  const parsed = updateOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: "Invalid order or status." };
  }
  const { orderId, status } = parsed.data;

  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { status: true, paymentMethod: true, paymentStatus: true },
    });

    if (!order) return { success: false, message: "Order Not Found" };
    if (order.status === status) {
      return { success: true, message: "Status is already up to date." };
    }
    if (!ALLOWED_TRANSITIONS[order.status].includes(status)) {
      return {
        success: false,
        message: `An order can't go from ${order.status} to ${status}.`,
      };
    }

    const now = new Date();
    const data: Prisma.OrderUpdateManyMutationInput = { status };

    if (status === OrderStatus.SHIPPED) data.shippedAt = now;
    if (status === OrderStatus.CANCELLED) data.cancelledAt = now;
    if (status === OrderStatus.DELIVERED) {
      data.deliveredAt = now;
      // Cash on Delivery: the money is collected when the parcel arrives.
      if (
        order.paymentMethod === PaymentMethod.CASH_ON_DELIVERY &&
        order.paymentStatus === PaymentStatus.PENDING
      ) {
        data.paymentStatus = PaymentStatus.PAID;
        data.paidAt = now;
      }
    }

    const changed = await prisma.$transaction(async (tx) => {
      // Only update if the status is STILL what we read (two admins at once).
      const result = await tx.order.updateMany({
        where: { id: orderId, status: order.status },
        data,
      });
      if (result.count === 0) return false;

      if (status === OrderStatus.CANCELLED) {
        // Put the reserved stock back. Runs once: CANCELLED is a final state.
        const items = await tx.orderItem.findMany({
          where: { orderId },
          select: { productId: true, quantity: true, size: true, color: true },
        });
        for (const item of items) {
          await tx.productVariant.updateMany({
            where: {
              productId: item.productId,
              size: item.size as Size,
              color: item.color,
            },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
      return true;
    });

    if (!changed) {
      return {
        success: false,
        message: "This order was just changed by someone else. Refresh and try again.",
      };
    }

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);

    const paidByCard =
      order.paymentMethod === PaymentMethod.STRIPE &&
      order.paymentStatus === PaymentStatus.PAID;

    return {
      success: true,
      message:
        status === OrderStatus.CANCELLED
          ? paidByCard
            ? "Order cancelled and stock restored. This was paid by card: refund it in the Stripe dashboard."
            : "Order cancelled and stock restored."
          : "Order status updated successfully.",
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Unable to update order status" };
  }
}
