"use client";

import FrontendLayout from "@/components/layouts/FrontendLayout";
import BreadCrumb from "@/components/ui/BreadCrumb";
import ButtonLink from "@/components/ui/ButtonLink";
import ProductCard from "@/components/products/ProductCard";
import { useWishlistStore } from "@/store/wishlist-store";
import { useWishlistHydrated } from "@/store/useWishlistHydrated";
import { FiHeart, FiX } from "react-icons/fi";

export default function WishlistPage() {
  const hydrated = useWishlistHydrated();
  const items = useWishlistStore((s) => s.items);
  const remove = useWishlistStore((s) => s.remove);

  return (
    <FrontendLayout>
      <section className="py-12">
        <BreadCrumb items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]} />
        <h1 className="text-4xl font-semibold text-primary">My Wishlist</h1>
        <p className="mt-2 text-muted-foreground">
          Styles you have saved on this device.
        </p>

        {!hydrated ? (
          <div className="mt-10 h-64 animate-pulse rounded-2xl bg-surface" />
        ) : items.length === 0 ? (
          <div className="mt-10 flex min-h-80 flex-col items-center justify-center rounded-2xl border border-border bg-white px-6 py-16 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface">
              <FiHeart size={36} className="text-muted-foreground" />
            </div>
            <h2 className="mt-6 text-2xl font-semibold">Your wishlist is empty</h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              Tap the heart on any product to save it here for later.
            </p>
            <ButtonLink href="/shop" className="mt-6">
              Start Shopping
            </ButtonLink>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <div key={item.productId} className="relative">
                <ProductCard
                  product={{
                    id: item.productId,
                    name: item.name,
                    image: item.image,
                    price: item.price,
                    type: item.type,
                  }}
                />
                <button
                  onClick={() => remove(item.productId)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  className="absolute left-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow transition hover:bg-white"
                >
                  <FiX size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </FrontendLayout>
  );
}
