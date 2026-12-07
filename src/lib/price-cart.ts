import { prisma } from "@/database/db";
import { OrderError } from "@/lib/errors";
import { fromPaise, toPaise } from "@/lib/pricing";
import type { CartItemInput } from "@/lib/validations/order";

export interface PricedLine {
  productId: string;
  productName: string;
  imageUrl: string | null;
  hsnCode: string | null;
  size: string;
  color: string;
  quantity: number;
  unitPaise: number;
  /** GST-inclusive unit price in rupees, for storing on the order item */
  price: number;
}

/**
 * Loads the cart's products and checks EVERYTHING the server must not trust the
 * browser about: product exists and is not archived, the size+color variant
 * exists, and there is enough stock for the total quantity requested of it.
 * Prices always come from the database, never from the cart.
 *
 * Throws OrderError (customer-safe message) on any problem.
 */
export async function priceCart(cartItems: CartItemInput[]) {
  const productIds = [...new Set(cartItems.map((i) => i.productId))];

  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, archivedAt: null },
    include: {
      variants: true,
      images: { take: 1, orderBy: [{ position: "asc" }, { createdAt: "asc" }] },
    },
  });

  if (products.length !== productIds.length) {
    throw new OrderError("One or more products are no longer available.");
  }

  // Same variant may appear on several cart lines -> check the combined total.
  const requested = new Map<string, number>();
  const keyOf = (productId: string, size: string, color: string) =>
    `${productId}|${size}|${color}`;
  for (const item of cartItems) {
    const key = keyOf(item.productId, item.size, item.color);
    requested.set(key, (requested.get(key) ?? 0) + item.quantity);
  }

  let subtotalPaise = 0;
  const lines: PricedLine[] = cartItems.map((item) => {
    const product = products.find((p) => p.id === item.productId)!;
    const label = `${product.name} (${item.size}, ${item.color})`;

    const variant = product.variants.find(
      (v) => v.size === item.size && v.color === item.color,
    );
    if (!variant) {
      throw new OrderError(`${label} is not available.`);
    }

    const wanted = requested.get(keyOf(item.productId, item.size, item.color)) ?? 0;
    if (variant.stock < wanted) {
      throw new OrderError(
        variant.stock <= 0
          ? `${label} is out of stock.`
          : `Only ${variant.stock} left of ${label}.`,
      );
    }

    const unitPaise = toPaise(Number(product.price));
    subtotalPaise += unitPaise * item.quantity;

    return {
      productId: product.id,
      productName: product.name,
      imageUrl: product.images[0]?.imageUrl ?? null,
      hsnCode: product.hsnCode,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unitPaise,
      price: fromPaise(unitPaise),
    };
  });

  return { lines, subtotalPaise };
}
