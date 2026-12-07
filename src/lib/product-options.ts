import { Category, ProductType, Size } from "@/generated/prisma/enums";
import { ALL_PRODUCT_TYPES, TYPES_BY_CATEGORY } from "@/lib/catalog";

// One list used by BOTH the add-product and edit-product forms.
export const availableSizes: Size[] = [
  Size.XS,
  Size.S,
  Size.M,
  Size.L,
  Size.XL,
  Size.XXL,
];

export const categories: Category[] = [Category.MEN, Category.WOMEN];

// Every type (admin forms filter this by the chosen category with typesFor()).
export const productTypes: ProductType[] = ALL_PRODUCT_TYPES;

/** Types that make sense for a category (e.g. Dresses only for Women). */
export const typesFor = (category: Category): ProductType[] =>
  TYPES_BY_CATEGORY[category];

export const availableColors = [
  { name: "Black", value: "#000000" },
  { name: "White", value: "#FFFFFF" },
  { name: "Gray", value: "#6B7280" },
  { name: "Navy", value: "#1E3A8A" },
  { name: "Blue", value: "#2563EB" },
  { name: "Brown", value: "#8B5E3C" },
  { name: "Green", value: "#15803D" },
  { name: "Red", value: "#DC2626" },
  { name: "Beige", value: "#D8C3A5" },
  { name: "Cream", value: "#F3EBDD" },
  { name: "Khaki", value: "#C3B091" },
  { name: "Tan", value: "#B98B5E" },
  { name: "Olive", value: "#6B7A3A" },
  { name: "Sage", value: "#9CAF88" },
  { name: "Mustard", value: "#D4A017" },
  { name: "Maroon", value: "#7B2D3B" },
  { name: "Dusty Pink", value: "#D9A5A8" },
  { name: "Light Blue", value: "#A9C7E8" },
];
