import FrontendLayout from "@/components/layouts/FrontendLayout";
import PageHero from "@/components/layouts/PageHero";
import ButtonLink from "@/components/ui/ButtonLink";
import type { Metadata } from "next";
import Image from "next/image";
import { FiAward, FiHeart, FiRefreshCw, FiSmile } from "react-icons/fi";

export const metadata: Metadata = {
  title: "About Us",
  description: "Our story: effortless, well-made fashion for men and women.",
};

const values = [
  { icon: FiAward, title: "Quality First", text: "Soft, durable fabrics and careful stitching in every piece we sell." },
  { icon: FiHeart, title: "Made to be Worn", text: "Easy, versatile styles that go from work to weekend without effort." },
  { icon: FiRefreshCw, title: "Easy Returns", text: "Not the right fit? Return or exchange within 7 days of delivery." },
  { icon: FiSmile, title: "Friendly Support", text: "A real team that answers your questions and sorts out any problem." },
];

export default function AboutPage() {
  return (
    <FrontendLayout bleed>
      <PageHero
        eyebrow="About Us"
        title="Timeless Fashion for Every Occasion"
        text="Style that is effortless, comfortable and made to last."
        image="/images/header/shop.webp"
      />

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="text-3xl font-semibold text-primary sm:text-4xl">Our Story</h2>
          <p className="mt-6 leading-8 text-muted-foreground">
            At Fashion, we believe great style should be effortless. Our collections for men
            and women are thoughtfully chosen, with quality fabrics and modern cuts, to help you
            look and feel your best every day.
          </p>
          <p className="mt-4 leading-8 text-muted-foreground">
            From everyday shirts, tees and jeans to dresses, co-ord sets and festive ethnic
            wear, we focus on pieces you will actually reach for, backed by fair prices, quality
            and friendly service.
          </p>
          <ButtonLink href="/shop" className="mt-8" paddingX="px-8">
            Explore the Collection
          </ButtonLink>
        </div>

        <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-surface">
          <Image
            src="/images/pages/about.webp"
            alt="Inside the Fashion studio"
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-semibold text-primary">What We Stand For</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl bg-white p-6 text-center shadow-sm">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface text-gold">
                  <Icon aria-hidden size={24} />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </FrontendLayout>
  );
}
