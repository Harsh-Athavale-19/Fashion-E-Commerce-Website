import { randomBytes } from "crypto";
import { prisma } from "@/database/db";
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  type Size,
} from "@/generated/prisma/enums";
import { OrderError } from "@/lib/errors";
import { COUNTRY } from "@/lib/india";
import { calculateTotals, fromPaise } from "@/lib/pricing";
import { priceCart } from "@/lib/price-cart";
import { calculateShipping } from "@/lib/shipping";
import {
  cartItemsSchema,
  parseOrThrow,
  shippingAddressSchema,
  type CartItemInput,
  type ShippingAddressInput,
} from "@/lib/validations/order";

interface CreateOrderInput {
  userId: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status?: OrderStatus;
  shippingAddress: ShippingAddressInput;
  cartItems: CartItemInput[];
  stripeSessionId?: string | null;
  paymentIntentId?: string | null;
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const random = randomBytes(4).toString("hex").toUpperCase();
  return `ORD-${year}-${random}`;
}

/**
 * INTERNAL ONLY (no "use server"). It trusts userId / paymentStatus / status, so
 * it must only be called by placeOrder (COD) and the Stripe webhook after they
 * have authenticated the caller.
 *
 * Throws OrderError for customer-safe business failures.
 */
export async function createOrder(input: CreateOrderInput) {
  const shippingAddress = parseOrThrow(shippingAddressSchema, input.shippingAddress);
  const cartItems = parseOrThrow(cartItemsSchema, input.cartItems);

  // Validates products, variants and stock; prices come from the database.
  const { lines, subtotalPaise } = await priceCart(cartItems);

  // Shipping comes from the PIN code, never from the browser.
  const shipping = calculateShipping(subtotalPaise, shippingAddress.postalCode);
  if (!shipping) throw new OrderError("Enter a valid 6-digit PIN code.");

  // Prices include GST: total = subtotal + shipping, tax = GST contained in it.
  const totals = calculateTotals(
    lines.map((line) => ({ unitPaise: line.unitPaise, quantity: line.quantity })),
    shipping.shippingPaise,
  );

  return prisma.$transaction(async (tx) => {
    // 1) Frozen copy of the address typed at checkout, owned by this order.
    const snapshot = await tx.address.create({
      data: {
        ...shippingAddress,
        country: COUNTRY,
        isDefault: false,
        isSnapshot: true,
        userId: input.userId,
      },
    });

    // 2) First purchase? Also save it as the user's default address.
    const hasDefault = await tx.address.findFirst({
      where: { userId: input.userId, isDefault: true },
      select: { id: true },
    });
    if (!hasDefault) {
      await tx.address.create({
        data: { ...shippingAddress, country: COUNTRY, isDefault: true, userId: input.userId },
      });
    }

    // 3) Atomic stock guard PER VARIANT: only decrements if enough stock is
    //    STILL there, so two buyers can never both take the last item.
    for (const line of lines) {
      const result = await tx.productVariant.updateMany({
        where: {
          productId: line.productId,
          size: line.size as Size, // priceCart verified this variant exists
          color: line.color,
          stock: { gte: line.quantity },
        },
        data: { stock: { decrement: line.quantity } },
      });
      if (result.count === 0) {
        throw new OrderError(
          `${line.productName} (${line.size}, ${line.color}) just sold out.`,
        );
      }
    }

    return tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        stripeSessionId: input.stripeSessionId,
        paymentIntentId: input.paymentIntentId,
        paidAt: input.paymentStatus === PaymentStatus.PAID ? new Date() : null,
        taxIncluded: true,
        subtotal: fromPaise(totals.subtotalPaise),
        shipping: fromPaise(totals.shippingPaise),
        shippingZone: shipping.zone,
        tax: fromPaise(totals.taxPaise),
        total: fromPaise(totals.totalPaise),
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentStatus,
        status: input.status ?? OrderStatus.PENDING,
        userId: input.userId,
        addressId: snapshot.id,
        items: {
          create: lines.map((line, index) => ({
            productId: line.productId,
            quantity: line.quantity,
            price: line.price,
            size: line.size,
            color: line.color,
            productName: line.productName, // snapshots
            imageUrl: line.imageUrl,
            gstRate: totals.lines[index].gstRate, // GST snapshot for the invoice
            hsnCode: line.hsnCode,
            taxAmount: fromPaise(totals.lines[index].taxPaise),
          })),
        },
      },
    });
  });
}
