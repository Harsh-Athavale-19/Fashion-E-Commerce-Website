import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

interface PromoBannerProps {
  image: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
}

/** Wide banner: photo on the right, text on the left (fades into the photo on mobile). */
export default function PromoBanner({
  image,
  eyebrow,
  title,
  text,
  cta,
  href,
}: PromoBannerProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="relative min-h-60 overflow-hidden rounded-2xl bg-surface sm:aspect-3/1 sm:min-h-0">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="object-cover object-right"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background/90 via-background/60 to-transparent sm:from-transparent sm:via-transparent" />
        <div className="relative flex h-full min-h-60 max-w-sm flex-col justify-center p-6 sm:min-h-0 sm:max-w-md sm:p-10">
          <p className="w-fit rounded-full bg-gold px-3 py-1 font-heading text-[10px] font-semibold uppercase tracking-widest text-white shadow-sm sm:text-xs">
            {eyebrow}
          </p>
          <h3 className="mt-3 font-heading text-2xl font-semibold leading-tight text-primary sm:text-4xl">
            {title}
          </h3>
          <p className="mt-2 text-sm text-foreground sm:text-base">{text}</p>
          <Link
            href={href}
            className="mt-5 inline-flex h-11 w-fit items-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            {cta} <FiArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
