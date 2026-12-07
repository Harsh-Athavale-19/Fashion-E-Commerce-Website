import { PAGE_SIZE, shopHref, type ShopQuery } from "@/lib/shop-params";
import { firstImage } from "@/lib/image";
import { getShopProducts } from "@/server-actions/product/getShopProducts";
import Link from "next/link";
import ProductCard from "../products/ProductCard";
import EmptyState from "../ui/EmptyState";
import Pagination from "../ui/Pagination";

interface ShopProductsProps {
  query: ShopQuery;
}

export default async function ShopProducts({ query }: ShopProductsProps) {
  const { products, total, page, totalPages } = await getShopProducts(query);

  if (products.length === 0) {
    return (
      <EmptyState
        title="No Products Found"
        subTitle={
          query.q
            ? `Nothing matched “${query.q}”. Try a different word or remove some filters.`
            : "Try changing your filters or check back later."
        }
      />
    );
  }

  const from = (page - 1) * PAGE_SIZE + 1;
  const to = from + products.length - 1;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <p>
          Showing {from}–{to} of {total} product{total !== 1 && "s"}
          {query.q && (
            <>
              {" "}
              for <span className="font-medium text-foreground">“{query.q}”</span>
            </>
          )}
        </p>
        {query.q && (
          <Link
            href={shopHref(query, { q: "", page: 1 })}
            className="font-medium text-primary hover:underline"
          >
            Clear search
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={{
              id: product.id,
              name: product.name,
              image: firstImage(product.images),
              price: product.price,
              type: product.productType,
              bestSeller: product.bestSeller,
            }}
          />
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(p) => shopHref(query, { page: p })}
      />
    </>
  );
}
