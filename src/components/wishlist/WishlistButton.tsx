"use client";

import type { WishlistItem } from "@/store/wishlist-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { useWishlistHydrated } from "@/store/useWishlistHydrated";
import toast from "react-hot-toast";
import { FiHeart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa6";

interface WishlistButtonProps {
  item: WishlistItem;
  /** "icon" = round overlay button for cards, "full" = labelled button for the product page. */
  variant?: "icon" | "full";
}

export default function WishlistButton({ item, variant = "icon" }: WishlistButtonProps) {
  const hydrated = useWishlistHydrated();
  const toggle = useWishlistStore((s) => s.toggle);
  const saved = useWishlistStore((s) => s.items.some((i) => i.productId === item.productId));
  const active = hydrated && saved;

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(item);
    toast.success(added ? "Saved to wishlist." : "Removed from wishlist.");
  };

  const Icon = active ? FaHeart : FiHeart;
  const label = active ? "Remove from wishlist" : "Add to wishlist";

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border bg-white px-5 font-medium transition-colors hover:bg-surface"
      >
        <Icon size={18} className={active ? "text-destructive" : ""} />
        {active ? "Saved" : "Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow transition hover:scale-110"
    >
      <Icon size={17} className={active ? "text-destructive" : "text-foreground"} />
    </button>
  );
}
