import { Category, ProductType } from "@/generated/prisma/enums";

/** Human label for every product type (used by filters, cards, admin). */
export const PRODUCT_TYPE_LABEL: Record<ProductType, string> = {
  SHIRTS: "Shirts",
  T_SHIRTS: "T-Shirts",
  JEANS: "Jeans",
  TROUSERS: "Trousers",
  HOODIES: "Hoodies",
  SWEATSHIRTS: "Sweatshirts",
  JACKETS: "Jackets",
  SHORTS: "Shorts",
  ETHNIC_WEAR: "Ethnic Wear",
  TOPS: "Tops",
  DRESSES: "Dresses",
  SKIRTS: "Skirts",
  CO_ORD_SETS: "Co-ord Sets",
};

export const CATEGORY_LABEL: Record<Category, string> = {
  MEN: "Men",
  WOMEN: "Women",
};

/** Which product types exist for each category, in display order. */
export const TYPES_BY_CATEGORY: Record<Category, ProductType[]> = {
  MEN: [
    "SHIRTS",
    "T_SHIRTS",
    "JEANS",
    "TROUSERS",
    "HOODIES",
    "SWEATSHIRTS",
    "JACKETS",
    "SHORTS",
    "ETHNIC_WEAR",
  ],
  WOMEN: [
    "TOPS",
    "DRESSES",
    "SHIRTS",
    "JEANS",
    "TROUSERS",
    "SKIRTS",
    "HOODIES",
    "SWEATSHIRTS",
    "JACKETS",
    "ETHNIC_WEAR",
    "CO_ORD_SETS",
  ],
};

/** Every type once (union of both lists), for places that are not category-aware. */
export const ALL_PRODUCT_TYPES: ProductType[] = Array.from(
  new Set([...TYPES_BY_CATEGORY.MEN, ...TYPES_BY_CATEGORY.WOMEN]),
);

/** Tile images in /public/images/cat, one per category + type. */
const CAT_IMAGE: Record<Category, Partial<Record<ProductType, string>>> = {
  MEN: {
    SHIRTS: "men-shirts",
    T_SHIRTS: "men-tshirts",
    JEANS: "men-jeans",
    TROUSERS: "men-trousers",
    HOODIES: "men-hoodies",
    SWEATSHIRTS: "men-sweatshirts",
    JACKETS: "men-jackets",
    SHORTS: "men-shorts",
    ETHNIC_WEAR: "men-ethnic",
  },
  WOMEN: {
    TOPS: "women-tops",
    DRESSES: "women-dresses",
    SHIRTS: "women-shirts",
    JEANS: "women-jeans",
    TROUSERS: "women-trousers",
    SKIRTS: "women-skirts",
    HOODIES: "women-hoodies",
    SWEATSHIRTS: "women-sweatshirts",
    JACKETS: "women-jackets",
    ETHNIC_WEAR: "women-ethnic",
    CO_ORD_SETS: "women-coord",
  },
};

export function categoryTileImage(category: Category, type: ProductType) {
  return `/images/cat/${CAT_IMAGE[category][type]}.webp`;
}

export function shopLink(category: Category, type?: ProductType) {
  const params = new URLSearchParams({ category });
  if (type) params.set("productType", type);
  return `/shop?${params.toString()}`;
}

/** The two storefront sections, with their hero images and URLs. */
export const STOREFRONTS: Record<
  Category,
  { slug: "men" | "women"; title: string; tagline: string; header: string }
> = {
  MEN: {
    slug: "men",
    title: "Men",
    tagline: "Modern looks. Timeless appeal.",
    header: "/images/header/men.webp",
  },
  WOMEN: {
    slug: "women",
    title: "Women",
    tagline: "Grace in every detail.",
    header: "/images/header/women.webp",
  },
};
