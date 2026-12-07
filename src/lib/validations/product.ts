import { Category, ProductType, Size } from "@/generated/prisma/enums";
import { z } from "zod";
import { priceGapError } from "@/lib/gst";
import { TYPES_BY_CATEGORY } from "@/lib/catalog";

export const MAX_IMAGES = 4;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB each

export const productFieldsSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(120),
  description: z.string().trim().min(5, "Description is required.").max(5000),
  price: z
    .number({ error: "Price must be a number." })
    .positive("Price must be greater than 0.")
    .max(100000)
    .superRefine((price, ctx) => {
      const message = priceGapError(Math.round(price * 100));
      if (message) ctx.addIssue({ code: "custom", message });
    }),
  // Optional, digits only. Needed on the GST invoice.
  hsnCode: z
    .string()
    .regex(/^[0-9]{4,8}$/, "HSN code must be 4 to 8 digits.")
    .optional(),
  category: z.enum(Category),
  productType: z.enum(ProductType),
  bestSeller: z.boolean(),
  sizes: z.array(z.enum(Size)).min(1, "Select at least one size."),
  colors: z
    .array(
      z.object({
        // "|" is reserved: it separates size and color in variant keys
        name: z.string().trim().min(1).max(40).regex(/^[^|]+$/, "Invalid color name."),
        value: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid color value."),
      }),
    )
    .min(1, "Select at least one color."),
}).refine((p) => TYPES_BY_CATEGORY[p.category].includes(p.productType), {
  path: ["productType"],
  message: "This product type is not available for the selected category.",
});

export type ProductFields = z.infer<typeof productFieldsSchema>;

export function parseJson<T>(value: FormDataEntryValue | null): T | undefined {
  if (typeof value !== "string") return undefined;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

/** Reads + validates the product fields of a create/edit form submission. */
export function readProductFields(
  formData: FormData,
): { ok: true; data: ProductFields } | { ok: false; message: string } {
  const colorsRaw = formData
    .getAll("colors")
    .map((c) => parseJson<{ name: string; value: string }>(c));
  if (colorsRaw.some((c) => !c)) return { ok: false, message: "Invalid colors." };

  const parsed = productFieldsSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: Number(formData.get("price")),
    hsnCode: String(formData.get("hsnCode") ?? "").trim() || undefined,
    category: formData.get("category"),
    productType: formData.get("productType"),
    bestSeller: formData.get("bestSeller") === "true",
    sizes: [...new Set(formData.getAll("sizes"))],
    colors: colorsRaw,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }

  // One entry per color name.
  const names = [...new Set(parsed.data.colors.map((c) => c.name))];
  const colors = names.map((n) => parsed.data.colors.find((c) => c.name === n)!);

  return { ok: true, data: { ...parsed.data, colors } };
}

/** Returns an error message, or null when every file is an acceptable image. */
export function checkImageFiles(files: File[]): string | null {
  for (const file of files) {
    if (!file.type.startsWith("image/")) return "Only image files are allowed.";
    if (file.size > MAX_IMAGE_BYTES) return "Each image must be 5 MB or smaller.";
  }
  return null;
}
