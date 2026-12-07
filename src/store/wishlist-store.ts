import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductType } from "@/generated/prisma/enums";

export interface WishlistItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  type?: ProductType;
}

interface WishlistStore {
  items: WishlistItem[];
  has: (productId: string) => boolean;
  toggle: (item: WishlistItem) => boolean; // returns true when the item was added
  remove: (productId: string) => void;
  clear: () => void;
}

/** Saved in this browser only (no account needed). Hydrated by CartHydration. */
export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      has: (productId) => get().items.some((i) => i.productId === productId),
      toggle: (item) => {
        if (get().has(item.productId)) {
          set({ items: get().items.filter((i) => i.productId !== item.productId) });
          return false;
        }
        set({ items: [item, ...get().items] });
        return true;
      },
      remove: (productId) =>
        set({ items: get().items.filter((i) => i.productId !== productId) }),
      clear: () => set({ items: [] }),
    }),
    {
      name: "wishlist-storage",
      partialize: (state) => ({ items: state.items }),
      skipHydration: true,
    },
  ),
);
