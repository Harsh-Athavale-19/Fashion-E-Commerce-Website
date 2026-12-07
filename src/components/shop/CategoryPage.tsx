import type { Category } from "@/generated/prisma/enums";
import {
  PRODUCT_TYPE_LABEL,
  STOREFRONTS,
  TYPES_BY_CATEGORY,
  categoryTileImage,
  shopLink,
} from "@/lib/catalog";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import FrontendLayout from "../layouts/FrontendLayout";
import ProductCardSkeleton from "../loading/skeletons/ProductCardSkeleton";
import ProductCard from "../products/ProductCard";
import SectionHeader from "../ui/SectionHeader";
import BreadCrumb from "../ui/BreadCrumb";
import { firstImage } from "@/lib/image";
import { getShopProducts } from "@/server-actions/product/getShopProducts";
import { parseShopParams } from "@/lib/shop-params";

/** Landing page for /men and /women: banner, type tiles, newest products. */
export default function CategoryPage({ category }: { category: Category }) {
  const front = STOREFRONTS[category];
  return (
    <FrontendLayout bleed>
      <section className="relative h-56 w-full overflow-hidden bg-surface sm:h-72 lg:h-120">
        <Image
          src={front.header}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-top-right"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background/80 via-background/30 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-semibold text-primary sm:text-6xl">
            {front.title}
          </h1>
          <p className="mt-2 text-base sm:text-lg">{front.tagline}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <BreadCrumb
          items={[{ label: "Home", href: "/" }, { label: front.title }]}
        />

        <SectionHeader title={`Shop ${front.title} by Type`} />
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {TYPES_BY_CATEGORY[category].map((type) => (
            <li key={type}>
              <Link
                href={shopLink(category, type)}
                className="group block overflow-hidden rounded-xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative aspect-square">
                  <Image
                    src={categoryTileImage(category, type)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 16vw, 30vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="py-2.5 text-center text-sm font-medium">
                  {PRODUCT_TYPE_LABEL[type]}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <SectionHeader title={`New in ${front.title}`} />
        <Suspense fallback={<ProductCardSkeleton number={4} />}>
          <CategoryProducts category={category} />
        </Suspense>

        <div className="mt-8 text-center">
          <Link
            href={shopLink(category)}
            className="inline-flex h-12 items-center rounded-lg bg-primary px-8 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            View all {front.title}&apos;s products
          </Link>
        </div>
      </div>
    </FrontendLayout>
  );
}

async function CategoryProducts({ category }: { category: Category }) {
  const query = { ...parseShopParams({}), categories: [category] };
  const { products } = await getShopProducts(query);
  if (products.length === 0) {
    return (
      <p className="py-10 text-center text-muted-foreground">
        New styles are on the way. Check back soon.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
      {products.slice(0, 8).map((product) => (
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
  );
}
