import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

const banners = [
  {
    image: "/images/banner/for-him.webp",
    eyebrow: "For Him",
    title: "Modern Looks. Timeless Appeal.",
    cta: "Shop Men",
    href: "/men",
  },
  {
    image: "/images/banner/for-her.webp",
    eyebrow: "For Her",
    title: "Grace in Every Detail.",
    cta: "Shop Women",
    href: "/women",
  },
];

export default function GenderBanners() {
  return (
    <section className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-8 sm:px-6 md:grid-cols-2 lg:px-8">
      {banners.map((b) => (
        <div
          key={b.eyebrow}
          className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface sm:aspect-[16/10] md:aspect-[4/3]"
        >
          <Image
            src={b.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />

          {/* Content */}
          <div className="absolute inset-y-0 right-0 flex w-[48%] flex-col justify-center pr-4 sm:pr-6 lg:pr-8">
            <p className="w-fit rounded-full bg-gold px-3 py-1 font-heading text-[10px] font-semibold uppercase tracking-widest text-white shadow-sm sm:text-xs">
              {b.eyebrow}
            </p>

            <h3 className="mt-3 font-heading text-xl font-semibold leading-[1.2] text-primary sm:text-2xl lg:text-3xl">
              {b.title}
            </h3>

            <Link
              href={b.href}
              className="mt-4 inline-flex h-10 w-fit items-center gap-2 rounded-md border border-primary/60 px-3 text-xs font-medium text-primary transition-all duration-300 hover:bg-primary hover:text-primary-foreground sm:px-4 sm:text-sm"
            >
              {b.cta}
              <FiArrowRight
                aria-hidden
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}
