import FrontendLayout from "@/components/layouts/FrontendLayout";
import PageHero from "@/components/layouts/PageHero";
import { formatINR } from "@/lib/format";
import { SHIPPING_ZONES } from "@/lib/shipping";
import type { Metadata } from "next";
import Link from "next/link";
import { FiChevronDown } from "react-icons/fi";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about orders, payment, shipping, returns and sizing.",
};

const rupees = (paise: number) => formatINR(paise / 100);
const z = SHIPPING_ZONES;

const groups: { title: string; items: { q: string; a: React.ReactNode }[] }[] = [
  {
    title: "Orders & Payment",
    items: [
      {
        q: "How do I place an order?",
        a: "Choose your size and color, add the item to your cart, then go to checkout, enter your delivery address and pick a payment method. You need to be signed in to check out.",
      },
      {
        q: "Which payment methods do you accept?",
        a: "You can pay by card online (processed securely by Stripe) or choose Cash on Delivery.",
      },
      {
        q: "Are prices inclusive of GST?",
        a: "Yes. All prices shown include GST, and the GST included is shown in your cart and order summary.",
      },
      {
        q: "How can I track my order?",
        a: (
          <>
            Sign in and open{" "}
            <Link href="/account/orders" className="font-medium text-accent hover:underline">
              My Orders
            </Link>{" "}
            to see the latest status of every order.
          </>
        ),
      },
    ],
  },
  {
    title: "Shipping",
    items: [
      {
        q: "How much is shipping?",
        a: `${z[1].name}: free. ${z[2].name}: ${rupees(z[2].chargePaise)}, free on orders from ${rupees(z[2].freeFromPaise ?? 0)}. ${z[3].name}: ${rupees(z[3].chargePaise)}. ${z[4].name}: ${rupees(z[4].chargePaise)}. The exact charge is shown at checkout once you enter your PIN code.`,
      },
      {
        q: "Do you deliver across India?",
        a: "Yes, we deliver to PIN codes across India. Enter yours at checkout to see the shipping charge.",
      },
    ],
  },
  {
    title: "Returns & Exchange",
    items: [
      {
        q: "What is your return policy?",
        a: (
          <>
            You can return or exchange unused items within 7 days of delivery. See the full{" "}
            <Link href="/returns" className="font-medium text-accent hover:underline">
              returns policy
            </Link>
            .
          </>
        ),
      },
      {
        q: "Can I exchange for a different size?",
        a: "Yes, subject to stock. Contact us with your order number and the size you need.",
      },
    ],
  },
  {
    title: "Sizing & Products",
    items: [
      {
        q: "How do I choose my size?",
        a: "Each product lists the available sizes (XS to XXL). If you are between two sizes, we suggest choosing the larger one for a more comfortable fit.",
      },
      {
        q: "Is my wishlist saved to my account?",
        a: "Your wishlist is saved in the browser on this device, so it will be here the next time you visit from the same device.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <FrontendLayout bleed>
      <PageHero
        eyebrow="Help Centre"
        title="Frequently Asked Questions"
        text="Quick answers about orders, shipping, returns and sizing."
        image="/images/header/shop.webp"
      />

      <div className="mx-auto max-w-3xl space-y-12 px-4 py-14 sm:px-6">
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="text-2xl font-semibold text-primary">{group.title}</h2>
            <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-white">
              {group.items.map((item) => (
                <details key={item.q} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <FiChevronDown className="shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pt-3 leading-7 text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}

        <p className="rounded-2xl bg-surface p-6 text-center">
          Still need help?{" "}
          <Link href="/contact" className="font-medium text-accent hover:underline">
            Contact our team
          </Link>
          .
        </p>
      </div>
    </FrontendLayout>
  );
}
