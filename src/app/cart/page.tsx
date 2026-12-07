"use client";

import EmptyCart from "@/components/cart/EmptyCart";
import CartSkeleton from "@/components/loading/skeletons/CartSkeleton";
import FrontendLayout from "@/components/layouts/FrontendLayout";
import BreadCrumb from "@/components/ui/BreadCrumb";
import Button from "@/components/ui/Button";
import { formatINR } from "@/lib/format";
import { calculateTotals, fromPaise, toPaise } from "@/lib/pricing";
import { useCartStore } from "@/store/cart-store";
import { useCartHydrated } from "@/store/useCartHydrated";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";

export default function CartPage() {
  const router = useRouter();
  const hydrated = useCartHydrated();

  const {
    subtotal,
    totalItems,
    cartItems,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCartStore();

  // Prices include GST, so GST is shown as "included", never added on top.
  const totals = calculateTotals(
    cartItems.map((item) => ({ unitPaise: toPaise(item.price), quantity: item.quantity })),
  );
  const tax = fromPaise(totals.taxPaise);
  const total = fromPaise(totals.totalPaise);

  // Don't claim "empty" before the saved cart has loaded from the browser.
  if (!hydrated) {
    return <CartSkeleton />;
  }

  if (totalItems() === 0) {
    return <EmptyCart />;
  }
  return (
    <FrontendLayout>
      <section className="mx-auto max-w-6xl py-12">
        {/* Header */}
        <div>
                    <BreadCrumb
            items={[{ label: "Home", href: "/" }, { label: "Cart" }]}
          />
          <h1 className="font-heading text-4xl font-semibold text-primary">
            Shopping Cart
          </h1>
          <p className="mt-2 text-muted-foreground">
            {totalItems()} Item{totalItems() !== 1 && "s"} in your cart
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
          {/* Left */}
          <div className="space-y-6">
            {cartItems.map((item) => (
              <div
                key={item.cartKey}
                className="flex flex-col gap-5 rounded-2xl border border-border bg-white p-5 transition hover:shadow-sm sm:flex-row"
              >
                {/* Product Image */}
                <div className="overflow-hidden rounded-xl">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={150}
                    height={180}
                    className="h-44 w-full object-cover sm:w-36"
                  />
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">
                      <Link href={`/products/${item.productId}`} className="hover:text-accent">
                        {item.name}
                      </Link>
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2 text-sm">
                      <span className="rounded-full bg-surface px-3 py-1">
                        Size: {item.size}
                      </span>

                      <span className="rounded-full bg-surface px-3 py-1">
                        Color: {item.color}
                      </span>
                    </div>
                    <p className="mt-5 text-2xl font-bold">
                      {formatINR(item.price)}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    {/* Quantity */}
                    <div className="flex items-center rounded-lg border border-border">
                      <button
                        onClick={() => decreaseQuantity(item.cartKey)}
                        className="p-3 transition hover:bg-surface"
                        aria-label="Decrease quantity"
                      >
                        <FiMinus />
                      </button>
                      <span className="min-w-12 text-center font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => increaseQuantity(item.cartKey)}
                        className="p-3 transition hover:bg-surface"
                        aria-label="Increase quantity"
                      >
                        <FiPlus />
                      </button>
                    </div>

                    <button
                      className="flex items-center gap-2 text-destructive transition hover:opacity-80"
                      onClick={() => removeFromCart(item.cartKey)}
                    >
                      <FiTrash2 />
                      <span className="text-sm font-medium">Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right */}
          <div className="h-fit rounded-2xl border border-border bg-white p-6 lg:sticky lg:top-28">
            <h2 className="font-heading text-2xl font-semibold">Order Summary</h2>
            <div className="mt-8 space-y-4">
              <div className="flex justify-between">
                <span>Items</span>
                <span>{totalItems()}</span>
              </div>

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(subtotal())}</span>
              </div>

              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-sm text-muted-foreground">
                  Calculated at checkout
                </span>
              </div>

              <div className="flex justify-between border-t border-border pt-4 text-xl font-bold">
                <span>Estimated total</span>
                <span>{formatINR(total)}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Includes GST of {formatINR(tax)}
              </p>
            </div>

            <Button
              fullWidth
              className="mt-8"
              onClick={() => router.push("/checkout")}
            >
              Proceed to Checkout
            </Button>
            <Link
              href="/shop"
              className="mt-5 block text-center text-sm font-medium text-primary hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    </FrontendLayout>
  );
}
