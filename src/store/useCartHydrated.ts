import { useSyncExternalStore } from "react";
import { useCartStore } from "./cart-store";

/**
 * The cart lives in localStorage, which the server can't see, so it loads
 * AFTER the first render (CartHydration calls rehydrate()). Until then
 * cartItems is [] and a page would wrongly flash "Your cart is empty".
 * Returns true once the saved cart has been loaded.
 */
export function useCartHydrated() {
  return useSyncExternalStore(
    (onChange) => useCartStore.persist.onFinishHydration(onChange),
    () => useCartStore.persist.hasHydrated(),
    () => false, // server: never hydrated
  );
}
