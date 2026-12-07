import { useSyncExternalStore } from "react";
import { useWishlistStore } from "./wishlist-store";

/** True once the saved wishlist has been loaded from localStorage. */
export function useWishlistHydrated() {
  return useSyncExternalStore(
    (onChange) => useWishlistStore.persist.onFinishHydration(onChange),
    () => useWishlistStore.persist.hasHydrated(),
    () => false,
  );
}
