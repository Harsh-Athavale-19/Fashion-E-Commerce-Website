"use server";
import { prisma } from "@/database/db";
import { OrderError } from "@/lib/errors";
import { priceCart } from "@/lib/price-cart";
import { calculateShipping } from "@/lib/shipping";
import { stripe } from "@/lib/stripe";
import {
  cartItemsSchema,
  parseOrThrow,
  shippingAddressSchema,
  type CartItemInput,
  type ShippingAddressInput,
} from "@/lib/validations/order";
import { getCurrentUser } from "../auth/getCurrentUser";

interface CreateStripeCheckoutSessionInput {
  shippingAddress: ShippingAddressInput;
  cartItems: CartItemInput[];
}

export async function createStripeCheckoutSession(
  data: CreateStripeCheckoutSessionInput,
) {
  let draftId: string | null = null;

  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Please Login First" };
    }

    const shippingAddress = parseOrThrow(shippingAddressSchema, data.shippingAddress);
    const cartItems = parseOrThrow(cartItemsSchema, data.cartItems);

    // Same checks as order creation: variant exists, enough stock, DB prices.
    const { lines, subtotalPaise } = await priceCart(cartItems);

    const stripeLineItems = lines.map((line) => ({
      quantity: line.quantity,
      price_data: {
        currency: "inr",
        unit_amount: line.unitPaise,
        product_data: {
          name: `${line.productName} (${line.size}, ${line.color})`,
        },
      },
    }));

    const shipping = calculateShipping(subtotalPaise, shippingAddress.postalCode);
    if (!shipping) throw new OrderError("Enter a valid 6-digit PIN code.");

    if (shipping.shippingPaise > 0) {
      stripeLineItems.push({
        quantity: 1,
        price_data: {
          currency: "inr",
          unit_amount: shipping.shippingPaise,
          product_data: { name: `Shipping (${shipping.zoneName})` },
        },
      });
    }
    // No separate tax line: prices already include GST, so the Stripe total
    // (items + shipping) is exactly the order total.

    // Save cart + address in OUR database. Stripe metadata is capped at 500
    // chars per value, so only the draft id travels through Stripe.
    const draft = await prisma.checkoutDraft.create({
      data: { userId: currentUser.id, shippingAddress, cartItems },
      select: { id: true },
    });
    draftId = draft.id;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: stripeLineItems,
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60, // 1 hour
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout`,
      metadata: {
        appName: "Fashion",
        userId: currentUser.id,
        draftId: draft.id,
      },
    });

    return { success: true, url: session.url };
  } catch (error) {
    console.error(error);

    if (draftId) {
      await prisma.checkoutDraft.deleteMany({ where: { id: draftId } }).catch(() => {});
    }

    return {
      success: false,
      message:
        error instanceof OrderError
          ? error.message
          : "Unable to create Stripe checkout session.",
    };
  }
}
