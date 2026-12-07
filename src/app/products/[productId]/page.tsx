import FrontendLayout from "@/components/layouts/FrontendLayout";
import ProductCardSkeleton from "@/components/loading/skeletons/ProductCardSkeleton";
import ProductPageSkeleton from "@/components/loading/skeletons/ProductPageSkeleton";
import ProductPageComponent from "@/components/products/ProductPageComponent";
import RelatedProducts from "@/components/products/RelatedProducts";
import { getProduct } from "@/server-actions/product/getProduct";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";

interface ProductPageProps {
  params: Promise<{
    productId: string;
  }>;
}

// One fetch shared by the page and its metadata.
const getCachedProduct = cache(getProduct);

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { productId } = await params;
  const product = await getCachedProduct(productId);
  if (!product) return { title: "Product not found" };
  const image = product.images[0]?.imageUrl;
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: image ? { images: [image] } : undefined,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { productId } = await params;
  return (
    <FrontendLayout>
      <Suspense fallback={<ProductPageSkeleton />}>
        <ProductContent productId={productId} />
      </Suspense>
    </FrontendLayout>
  );
}

async function ProductContent({ productId }: { productId: string }) {
  const product = await getCachedProduct(productId);
  if (!product) {
    notFound();
  }
  return (
    <>
      <ProductPageComponent product={product} />
      <Suspense fallback={<ProductCardSkeleton number={4} />}>
        <RelatedProducts
          productId={product.id}
          category={product.category}
          productType={product.productType}
        />
      </Suspense>
    </>
  );
}
