import FrontendLayout from "@/components/layouts/FrontendLayout";
import ProductCardSkeleton from "@/components/loading/skeletons/ProductCardSkeleton";
import FilterOptions from "@/components/shop/FilterOptions";
import ShopProducts from "@/components/shop/ShopProducts";
import ShopSearchBox from "@/components/shop/ShopSearchBox";
import SortOptions from "@/components/shop/SortOptions";
import { parseShopParams, shopHref } from "@/lib/shop-params";
import { Suspense } from "react";

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  // Untrusted URL -> safe, typed query (bad values are ignored, never thrown on).
  const query = parseShopParams(await searchParams);

  return (
    <FrontendLayout>
      <div className="flex flex-col sm:flex-row gap-5 my-10">
        <FilterOptions />

        <div className="flex-1">
          <ShopSearchBox key={query.q} />
          <SortOptions />

          {/* key => the skeleton shows again whenever the query/page changes */}
          <Suspense
            key={shopHref(query)}
            fallback={<ProductCardSkeleton number={8} shop />}
          >
            <ShopProducts query={query} />
          </Suspense>
        </div>
      </div>
    </FrontendLayout>
  );
}
