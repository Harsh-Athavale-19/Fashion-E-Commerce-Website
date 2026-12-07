import { z } from "zod";
import { OrderError } from "@/lib/errors";
import { normalizePhone, phoneField, pinField, stateField } from "@/lib/india";
import { statePinMismatch } from "@/lib/shipping";

export const MAX_QTY_PER_ITEM = 10;

export const cartItemSchema = z.object({
  productId: z.string().min(1, "Invalid product."),
  quantity: z
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(MAX_QTY_PER_ITEM, `You can order at most ${MAX_QTY_PER_ITEM} of an item.`),
  size: z.string().min(1, "Size is required."),
  color: z.string().min(1, "Color is required."),
});

export const cartItemsSchema = z
  .array(cartItemSchema)
  .min(1, "Your cart is empty.")
  .max(50, "Too many items in the cart.");

// India only: there is no country field (orders are saved with country "India").
// The PIN code decides the shipping zone, so it is required and must match the state.
export const shippingAddressSchema = z
  .object({
    firstName: z.string().trim().min(2, "First name is required.").max(50),
    lastName: z.string().trim().min(2, "Last name is required.").max(50),
    phone: phoneField.transform(normalizePhone), // stored as 10 digits
    street: z.string().trim().min(5, "Street address is required.").max(200),
    city: z.string().trim().min(2, "City is required.").max(100),
    state: stateField,
    postalCode: pinField,
  })
  .superRefine((value, ctx) => {
    const message = statePinMismatch(value.state, value.postalCode);
    if (message) ctx.addIssue({ code: "custom", path: ["postalCode"], message });
  });

export type CartItemInput = z.infer<typeof cartItemSchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;

/** Parse with zod and throw a single customer-safe OrderError on failure. */
export function parseOrThrow<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new OrderError(result.error.issues[0]?.message ?? "Invalid input.");
  }
  return result.data;
}
