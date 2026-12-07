"use server";
import { PaymentMethod, PaymentStatus } from "@/generated/prisma/enums";
import { OrderError } from "@/lib/errors";
import {
  cartItemsSchema,
  parseOrThrow,
  shippingAddressSchema,
  type CartItemInput,
  type ShippingAddressInput,
} from "@/lib/validations/order";
import { getCurrentUser } from "../auth/getCurrentUser";
import { createOrder } from "./createOrder";

interface PlaceOrderInput {
  shippingAddress: ShippingAddressInput;
  cartItems: CartItemInput[];
  paymentMethod: PaymentMethod;
}

export async function placeOrder(data: PlaceOrderInput) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Please Login First" };
    }

    // COD only. Stripe orders are created by the webhook after payment.
    if (data.paymentMethod !== PaymentMethod.CASH_ON_DELIVERY) {
      return { success: false, message: "Invalid payment method." };
    }

    const shippingAddress = parseOrThrow(shippingAddressSchema, data.shippingAddress);
    const cartItems = parseOrThrow(cartItemsSchema, data.cartItems);

    const order = await createOrder({
      userId: currentUser.id,
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      paymentStatus: PaymentStatus.PENDING,
      shippingAddress,
      cartItems,
    });

    return {
      success: true,
      orderNumber: order.orderNumber,
      message: "Order placed successfully",
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      // Only business errors are shown; DB/internal errors stay generic.
      message:
        error instanceof OrderError
          ? error.message
          : "Unable to place order. Please try again.",
    };
  }
}
