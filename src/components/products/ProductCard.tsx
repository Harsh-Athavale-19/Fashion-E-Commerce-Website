import { PRODUCT_TYPE_LABEL } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import type { ProductType } from "@/generated/prisma/enums";
import Image from "next/image";
import Link from "next/link";
import WishlistButton from "../wishlist/WishlistButton";

interface ProductCardType {
  id: string;
  name: string;
  image: string;
  price: number;
  type?: ProductType;
  bestSeller?: boolean;
}

interface ProductCardProps {
  product: ProductCardType;
}

export default function ProductCard({ product }: ProductCardProps) {
  const href = `/products/${product.id}`;
  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative">
      <WishlistButton
        item={{
          productId: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          type: product.type,
        }}
      />
      <Link href={href} aria-label={product.name}>
        <div className="relative aspect-4/5 overflow-hidden bg-surface">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          {product.bestSeller && (
            <span className="absolute bottom-2 left-2 rounded-full bg-primary px-2 py-0.5 text-[9px] font-medium uppercase tracking-wide text-primary-foreground sm:bottom-auto sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-[11px]">
              Best Seller
            </span>
          )}
        </div>
      </Link>
      </div>

      <div className="p-4 text-center">
        {product.type && (
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            {PRODUCT_TYPE_LABEL[product.type]}
          </p>
        )}
        <Link href={href}>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-foreground transition-colors group-hover:text-accent sm:text-base">
            {product.name}
          </h3>
        </Link>
        <p className="mt-2 text-base font-bold text-foreground">
          {formatINR(product.price)}
        </p>
        <Link
          href={href}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Select Options
        </Link>
      </div>
    </article>
  );
}
