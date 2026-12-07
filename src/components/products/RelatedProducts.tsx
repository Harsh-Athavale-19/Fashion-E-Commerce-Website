import type { Category, ProductType } from "@/generated/prisma/enums";
import { firstImage } from "@/lib/image";
import { getRelatedProducts } from "@/server-actions/product/getRelatedProducts";
import SectionHeader from "../ui/SectionHeader";
import ProductCard from "./ProductCard";

interface RelatedProductsProps {
  productId: string;
  category: Category;
  productType: ProductType;
}

export default async function RelatedProducts({
  productId,
  category,
  productType,
}: RelatedProductsProps) {
  const products = await getRelatedProducts(productId, category, productType);
  if (products.length === 0) return null;

  return (
    <section className="border-t border-border pb-6 pt-4">
      <SectionHeader title="You May Also Like" subTitle="More styles picked for you." />
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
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
    </section>
  );
}
