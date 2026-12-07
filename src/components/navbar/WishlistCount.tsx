"use client";

import { useWishlistStore } from "@/store/wishlist-store";
import { useWishlistHydrated } from "@/store/useWishlistHydrated";

export default function WishlistCount() {
  const hydrated = useWishlistHydrated();
  const count = useWishlistStore((s) => s.items.length);
  if (!hydrated || count === 0) return null;
  return (
    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[11px] font-semibold text-white">
      {count}
    </span>
  );
}
