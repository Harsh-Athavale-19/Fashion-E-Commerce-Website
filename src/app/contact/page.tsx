import FrontendLayout from "@/components/layouts/FrontendLayout";
import PageHero from "@/components/layouts/PageHero";
import { STORE_INFO } from "@/lib/store-info";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions about an order or a style? Get in touch with the Fashion team.",
};

export default function ContactPage() {
  const cards = [
    {
      icon: FiMapPin,
      title: "Our Store",
      body: STORE_INFO.addressLines.map((l) => <span key={l} className="block">{l}</span>),
    },
    {
      icon: FiMail,
      title: "Email",
      body: (
        <a href={`mailto:${STORE_INFO.email}`} className="hover:text-accent">
          {STORE_INFO.email}
        </a>
      ),
    },
    {
      icon: FiPhone,
      title: "Phone",
      body: (
        <a href={`tel:${STORE_INFO.phone.replace(/\s/g, "")}`} className="hover:text-accent">
          {STORE_INFO.phone}
        </a>
      ),
    },
    {
      icon: FiClock,
      title: "Business Hours",
      body: STORE_INFO.hours.map((l) => <span key={l} className="block">{l}</span>),
    },
  ];

  return (
    <FrontendLayout bleed>
      <PageHero
        eyebrow="Contact Us"
        title="We'd Love to Hear From You"
        text="Questions about an order, a size or a style? Our team is happy to help."
        image="/images/header/shop.webp"
      />

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-surface">
          <Image
            src="/images/pages/contact.webp"
            alt="Fashion customer support"
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <ul className="grid gap-5 sm:grid-cols-2">
            {cards.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-2xl border border-border bg-white p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-gold">
                  <Icon aria-hidden size={20} />
                </span>
                <h2 className="mt-3 font-heading text-lg font-semibold">{title}</h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>

          <p className="mt-8 rounded-2xl bg-surface p-5 text-sm leading-6">
            Looking for quick answers? Check our{" "}
            <Link href="/faq" className="font-medium text-accent hover:underline">FAQs</Link> or{" "}
            <Link href="/returns" className="font-medium text-accent hover:underline">returns policy</Link>.
          </p>
        </div>
      </section>
    </FrontendLayout>
  );
}
