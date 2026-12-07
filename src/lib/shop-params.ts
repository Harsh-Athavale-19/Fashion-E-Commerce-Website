import { Category, ProductType } from "@/generated/prisma/enums";

export const PAGE_SIZE = 12;

export const SORTS = ["newest", "oldest", "low-high", "high-low"] as const;
export type ShopSort = (typeof SORTS)[number];

type RawParams = Record<string, string | string[] | undefined>;

export interface ShopQuery {
  q: string;
  categories: Category[];
  productTypes: ProductType[];
  sort: ShopSort;
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  page: number;
}

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

/** "A,B,nonsense" -> only the values that really exist in the enum. */
function enumList<T extends string>(
  raw: string | undefined,
  allowed: readonly T[],
): T[] {
  const wanted = (raw ?? "").split(",");
  return allowed.filter((value) => wanted.includes(value));
}

function parsePrice(raw: string | undefined) {
  if (raw === undefined || raw.trim() === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 1_000_000 ? n : undefined;
}

/** Turns untrusted URL params into a safe, typed query. Never throws. */
export function parseShopParams(raw: RawParams): ShopQuery {
  let minPrice = parsePrice(first(raw.minPrice));
  let maxPrice = parsePrice(first(raw.maxPrice));
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const sortRaw = first(raw.sort);
  const page = Math.floor(Number(first(raw.page)));

  return {
    q: (first(raw.q) ?? "").trim().slice(0, 100),
    categories: enumList(first(raw.category), Object.values(Category)),
    productTypes: enumList(first(raw.productType), Object.values(ProductType)),
    sort: SORTS.find((s) => s === sortRaw) ?? "newest",
    minPrice,
    maxPrice,
    inStock: first(raw.inStock) === "1",
    page: Number.isFinite(page) && page >= 1 ? Math.min(page, 10_000) : 1,
  };
}

/** Builds a /shop URL from a query, leaving out anything that is a default. */
export function shopHref(query: ShopQuery, overrides: Partial<ShopQuery> = {}) {
  const q = { ...query, ...overrides };
  const params = new URLSearchParams();

  if (q.q) params.set("q", q.q);
  if (q.categories.length) params.set("category", q.categories.join(","));
  if (q.productTypes.length) params.set("productType", q.productTypes.join(","));
  if (q.minPrice !== undefined) params.set("minPrice", String(q.minPrice));
  if (q.maxPrice !== undefined) params.set("maxPrice", String(q.maxPrice));
  if (q.inStock) params.set("inStock", "1");
  if (q.sort !== "newest") params.set("sort", q.sort);
  if (q.page > 1) params.set("page", String(q.page));

  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

/** Page numbers to show, with null for "..." e.g. [1, null, 4, 5, 6, null, 20]. */
export function paginationRange(page: number, totalPages: number) {
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const result: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push(null);
    result.push(p);
  });
  return result;
}

/** URL for a raw params object (client components that edit URLSearchParams). */
export function shopUrl(params: URLSearchParams) {
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}
