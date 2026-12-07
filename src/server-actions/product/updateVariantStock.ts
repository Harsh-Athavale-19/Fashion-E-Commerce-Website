"use server";
import { prisma } from "@/database/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "../auth/require-admin";

const schema = z.object({
  productId: z.string().min(1),
  changes: z
    .array(
      z.object({
        variantId: z.string().min(1),
        previousStock: z.number().int().min(0),
        stock: z.number().int().min(0).max(100000),
      }),
    )
    .min(1)
    .max(200),
});

class StockConflictError extends Error {}

export async function updateVariantStock(input: z.input<typeof schema>) {
  await requireAdmin(); // outside try/catch: redirect() throws

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: "Invalid stock values." };
  }
  const { productId, changes } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      for (const change of changes) {
        // Only apply if stock is STILL what the admin saw. Otherwise a customer
        // bought something meanwhile and we'd silently overwrite their sale.
        const result = await tx.productVariant.updateMany({
          where: { id: change.variantId, productId, stock: change.previousStock },
          data: { stock: change.stock },
        });
        if (result.count === 0) throw new StockConflictError();
      }
    });

    revalidatePath("/admin/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/shop");

    return { success: true, message: "Stock updated." };
  } catch (error) {
    if (error instanceof StockConflictError) {
      return {
        success: false,
        message:
          "Stock changed while you were editing (probably a new order). Nothing was saved. Reload the page and try again.",
      };
    }
    console.error(error);
    return { success: false, message: "Unable to update stock." };
  }
}
