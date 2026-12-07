"use client";

import EmptyCart from "@/components/cart/EmptyCart";
import FrontendLayout from "@/components/layouts/FrontendLayout";
import CartSkeleton from "@/components/loading/skeletons/CartSkeleton";
import BreadCrumb from "@/components/ui/BreadCrumb";
import Input from "@/components/ui/Input";
import { useState } from "react";
import { FaMoneyBillWave, FaStripe } from "react-icons/fa6";
import z from "zod";
import Button from "../ui/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getProfile } from "@/server-actions/user/getProfile";
import Select from "@/components/ui/Select";
import { formatINR } from "@/lib/format";
import {
  INDIAN_STATES,
  PIN_REGEX,
  phoneField,
  pinField,
  stateField,
} from "@/lib/india";
import { calculateTotals, fromPaise, toPaise } from "@/lib/pricing";
import { calculateShipping, statePinMismatch } from "@/lib/shipping";
import { useCartStore } from "@/store/cart-store";
import { useCartHydrated } from "@/store/useCartHydrated";
import { placeOrder } from "@/server-actions/order/placeOrder";
import { PaymentMethod } from "@/generated/prisma/enums";
import toast from "react-hot-toast";
import { createStripeCheckoutSession } from "@/server-actions/order/createStripeCheckoutSession";

interface CheckoutPageComponentProps {
  user: Awaited<ReturnType<typeof getProfile>>;
}

const checkoutSchema = z
  .object({
    firstName: z.string().trim().min(2, "First Name must be at least 2 characters."),
    lastName: z.string().trim().min(2, "Last Name must be at least 2 characters."),
    email: z.email("Please enter a valid email address."),
    phone: phoneField,
    state: stateField,
    city: z.string().trim().min(2, "City is required."),
    address: z.string().trim().min(5, "Street address is required."),
    postalCode: pinField,
  })
  .superRefine((value, ctx) => {
    const message = statePinMismatch(value.state, value.postalCode);
    if (message) ctx.addIssue({ code: "custom", path: ["postalCode"], message });
  });

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPageComponent({
  user,
}: CheckoutPageComponentProps) {
  const { cartItems, clearCart, subtotal } = useCartStore();
  const hydrated = useCartHydrated();
  // Set just before we clear the cart after a successful order, so the page
  // doesn't flash "cart is empty" while navigating to the order page.
  const [orderPlaced, setOrderPlaced] = useState(false);
  const address = user?.addresses[0];
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: address?.firstName ?? "",
      lastName: address?.lastName ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      state: address?.state ?? "",
      city: address?.city ?? "",
      address: address?.street ?? "",
      postalCode: address?.postalCode ?? "",
    },
  });
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "stripe">("cod");

  const onSubmit = async (data: CheckoutFormValues) => {
    // Pay with cash on delivery
    if (paymentMethod === "cod") {
      const result = await placeOrder({
        paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
        shippingAddress: {
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          street: data.address,
          city: data.city,
          state: data.state,
          postalCode: data.postalCode,
        },

        cartItems: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
      });

      if (!result.success) {
        return toast.error(result.message as string);
      }

      toast.success("Order placed successfully.");

      setOrderPlaced(true);
      clearCart();

      router.push(`/account/orders/${result.orderNumber}`);
      return;
    }

    // Continue to stripe

    const result = await createStripeCheckoutSession({
      shippingAddress: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        street: data.address,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
      },

      cartItems: cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      })),
    });

    if (!result.success) {
      return toast.error(result.message as string);
    }

    if (!result.url) {
      return toast.error("Unable to start Stripe checkout");
    }

    router.push(result.url);
  };

  // Live preview only. The server works out the real shipping from the PIN code.
  const lineItems = cartItems.map((item) => ({
    unitPaise: toPaise(item.price),
    quantity: item.quantity,
  }));
  // Same arithmetic as the server (unit price x quantity, in paise).
  const subtotalPaise = lineItems.reduce((sum, i) => sum + i.unitPaise * i.quantity, 0);
  const pin = (watch("postalCode") ?? "").trim();
  const shipping = PIN_REGEX.test(pin) ? calculateShipping(subtotalPaise, pin) : null;
  const totals = calculateTotals(lineItems, shipping?.shippingPaise ?? 0);
  const tax = fromPaise(totals.taxPaise);
  const total = fromPaise(totals.totalPaise);

  if (!hydrated) {
    return <CartSkeleton />;
  }

  // Nothing to check out (e.g. someone opened /checkout directly).
  if (cartItems.length === 0 && !orderPlaced) {
    return <EmptyCart />;
  }

  return (
    <FrontendLayout>
      <section className="mx-auto max-w-7xl py-12">
        <div className="mb-10">
          <BreadCrumb
            items={[
              {
                label: "Home",
                href: "/",
              },
              {
                label: "Cart",
                href: "/cart",
              },
              {
                label: "Checkout",
              },
            ]}
          />

          <p className="mt-2 text-muted-foreground">
            Complete your order securely.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid gap-10 lg:grid-cols-[2fr_1fr]"
        >
          {/* Left */}
          <div className="space-y-8">
            {/* Shipping Address */}
            <div className="rounded-2xl border border-border bg-white p-6">
              <h2 className="font-heading text-2xl font-semibold">Shipping Address</h2>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Input
                  label="First Name"
                  placeholder="John"
                  {...register("firstName")}
                  error={errors.firstName?.message}
                />
                <Input
                  label="Last Name"
                  placeholder="Doe"
                  {...register("lastName")}
                  error={errors.lastName?.message}
                />
                <Input
                  label="Email Address"
                  placeholder="john@gmail.com"
                  readOnly
                  className="bg-surface"
                  {...register("email")}
                  error={errors.email?.message}
                />
                <Input
                  label="Phone Number"
                  placeholder="98200 12345"
                  inputMode="tel"
                  {...register("phone")}
                  error={errors.phone?.message}
                />
                <Input
                  label="PIN Code"
                  placeholder="400050"
                  inputMode="numeric"
                  maxLength={6}
                  {...register("postalCode")}
                  error={errors.postalCode?.message}
                />
                <Select
                  label="State"
                  options={INDIAN_STATES}
                  placeholder="Select state"
                  {...register("state")}
                  error={errors.state?.message}
                />
                <Input
                  label="City"
                  placeholder="Mumbai"
                  {...register("city")}
                  error={errors.city?.message}
                />
              </div>
              <div>
                <Input
                  label="Street Address"
                  variant="textarea"
                  placeholder="Flat / house no, building, street, area"
                  {...register("address")}
                  error={errors.address?.message}
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-2xl border border-border bg-white p-6">
              <h2 className="font-heading text-2xl font-semibold">Payment Method</h2>
              <div className="mt-6 space-y-4">
                <button
                  onClick={() => setPaymentMethod("cod")}
                  type="button"
                  aria-pressed={paymentMethod === "cod"}
                  className={`flex w-full items-center rounded-xl border p-5 text-left transition ${paymentMethod === "cod" ? "border-primary bg-primary/5" : "border-border hover:border-primary"}`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${paymentMethod === "cod" ? "border-primary" : "border-border"} `}
                    >
                      {paymentMethod === "cod" && (
                        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                      )}
                    </div>

                    <FaMoneyBillWave className="text-green-600" size={24} />

                    <div>
                      <p className="font-semibold">Cash on Delivery</p>
                      <p className="text-sm text-muted-foreground">
                        Pay when your order arrives.
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setPaymentMethod("stripe")}
                  type="button"
                  aria-pressed={paymentMethod === "stripe"}
                  className={`flex w-full items-center rounded-xl border p-5 text-left transition ${paymentMethod === "stripe" ? "border-primary bg-primary/5" : "border-border hover:border-primary"}`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${paymentMethod === "stripe" ? "border-primary" : "border-border"} `}
                    >
                      {paymentMethod === "stripe" && (
                        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                      )}
                    </div>

                    <FaStripe className="text-indigo-600" size={30} />

                    <div>
                      <p className="font-semibold">Pay with Stripe</p>
                      <p className="text-sm text-muted-foreground">
                        Visa, Mastercard and more.
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="h-fit rounded-2xl border border-border bg-white p-6 lg:sticky lg:top-28">
            <h2 className="font-heading text-2xl font-semibold">Order Summary</h2>
            <div className="mt-6 space-y-5">
              {cartItems.map((item) => (
                <div key={item.cartKey} className="flex gap-4">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={70}
                    height={85}
                    className="rounded-lg"
                  />
                  <div className="flex flex-1 justify-between">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(subtotal())}</span>
              </div>

              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {shipping
                    ? shipping.isFree
                      ? "Free"
                      : formatINR(fromPaise(shipping.shippingPaise))
                    : "Enter PIN code"}
                </span>
              </div>
              {shipping?.amountForFreePaise != null && (
                <p className="-mt-2 text-xs text-muted-foreground">
                  Add {formatINR(fromPaise(shipping.amountForFreePaise))} more for
                  free delivery.
                </p>
              )}


              <div className="flex justify-between border-t border-border pt-4 text-xl font-bold">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Includes GST of {formatINR(tax)}
              </p>
            </div>

            <Button
              fullWidth
              disabled={isSubmitting}
              type="submit"
              className="mt-8"
            >
              {isSubmitting
                ? "Processing..."
                : paymentMethod === "stripe"
                  ? "Continue to Stripe"
                  : "Place Order"}
            </Button>

            <Link
              href="/shop"
              className="mt-5 block text-center text-sm font-medium text-primary hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </form>
      </section>
    </FrontendLayout>
  );
}
