import { prisma } from "@/database/db";
import type { Prisma } from "@/generated/prisma/client";
import { PAGE_SIZE, type ShopQuery } from "@/lib/shop-params";

// No "use server": only called from server components, and as an action it
// would be a public endpoint that accepts arbitrary input from any browser.
export async function getShopProducts(query: ShopQuery) {
  // Every word must appear in the name OR description ("black hoodie" finds
  // "Classic Black Hoodie"). Capped at 5 words.
  const terms = query.q.split(/\s+/).filter(Boolean).slice(0, 5);

  const where: Prisma.ProductWhereInput = {
    archivedAt: null,
    ...(query.categories.length > 0 && { category: { in: query.categories } }),
    ...(query.productTypes.length > 0 && { productType: { in: query.productTypes } }),
    ...((query.minPrice !== undefined || query.maxPrice !== undefined) && {
      price: {
        ...(query.minPrice !== undefined && { gte: query.minPrice }),
        ...(query.maxPrice !== undefined && { lte: query.maxPrice }),
      },
    }),
    ...(query.inStock && { variants: { some: { stock: { gt: 0 } } } }),
    ...(terms.length > 0 && {
      AND: terms.map((term) => ({
        OR: [
          { name: { contains: term, mode: "insensitive" as const } },
          { description: { contains: term, mode: "insensitive" as const } },
        ],
      })),
    }),
  };

  // "id" as a tie-breaker: without it, products with the same price/date can
  // appear on two pages or on none while paging.
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    query.sort === "low-high"
      ? [{ price: "asc" }, { id: "asc" }]
      : query.sort === "high-low"
        ? [{ price: "desc" }, { id: "asc" }]
        : query.sort === "oldest"
          ? [{ createdAt: "asc" }, { id: "asc" }]
          : [{ createdAt: "desc" }, { id: "asc" }];

  try {
    const total = await prisma.product.count({ where });
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const page = Math.min(query.page, totalPages); // ?page=999 -> last page

    const products = await prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        images: { take: 1, orderBy: [{ position: "asc" }, { createdAt: "asc" }] },
      },
    });

    return {
      products: products.map((product) => ({
        ...product,
        price: Number(product.price),
      })),
      total,
      page,
      totalPages,
    };
  } catch (error) {
    console.error("Failed to fetch shop products:", error);
    return { products: [], total: 0, page: 1, totalPages: 1 };
  }
}
