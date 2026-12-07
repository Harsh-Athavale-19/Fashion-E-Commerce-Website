import { firstImage } from "@/lib/image";
import SectionHeader from "../ui/SectionHeader";
import ProductCard from "../products/ProductCard";
import { Suspense } from "react";
import { getBestSellerProducts } from "@/server-actions/product/getBestSellerProducts";
import ProductCardSkeleton from "../loading/skeletons/ProductCardSkeleton";

export const dynamic = "force-dynamic";

export default function BestSellers() {
  return (
    <section>
      <SectionHeader
        title="Featured Products"
        subTitle="Our most-loved pieces, picked by our customers."
      />

      <Suspense fallback={<ProductCardSkeleton number={5} />}>
        <BestSellersContent />
      </Suspense>
    </section>
  );
}

async function BestSellersContent() {
  const products = await getBestSellerProducts();
  return (
    <div className="my-10">
      <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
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
    </div>
  );
}
