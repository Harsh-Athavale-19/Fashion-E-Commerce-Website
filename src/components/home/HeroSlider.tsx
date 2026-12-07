"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";

const slides = [
  {
    image: "/images/hero/hero-1.webp",
    alt: "Woman in a beige blazer and sunglasses",
    title: "Elevate Your Style",
    text: "Discover the latest trends in fashion.",
    cta: "Shop Now",
    href: "/shop",
    position: "75% 0%",
  },
  {
    image: "/images/hero/hero-2.webp",
    alt: "Man in a navy overshirt leaning on an arch wall",
    title: "Modern Looks, Timeless Appeal",
    text: "Shirts, jackets and everyday essentials for men.",
    cta: "Shop Men",
    href: "/men",
    position: "78% 0%",
  },
  {
    image: "/images/hero/hero-3.webp",
    alt: "Woman in a festive kurta set",
    title: "The Ethnic Edit",
    text: "Kurta sets and festive wear for every celebration.",
    cta: "Shop Ethnic Wear",
    href: "/shop?productType=ETHNIC_WEAR",
    position: "78% 0%",
  },
];

const INTERVAL = 6000;

export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback(
    (next: number) => setIndex((next + slides.length) % slides.length),
    [],
  );

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative h-[480px] w-full overflow-hidden bg-surface sm:h-[520px] lg:h-auto lg:aspect-[7/3] lg:max-h-[620px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((slide, i) => {
        const active = i === index;
        return (
          <div
            key={slide.image}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-700 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              priority={i === 0}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: slide.position }}
            />
            {/* Readability: bottom fade on mobile, left fade on desktop */}
            <div className="absolute inset-0 bg-linear-to-t from-background/95 via-background/50 to-transparent lg:bg-linear-to-r lg:from-background/70 lg:via-transparent lg:to-transparent" />

            <div className="relative mx-auto flex h-full max-w-7xl items-end px-4 pb-14 sm:px-6 lg:items-center lg:px-8 lg:pb-0">
              <div className="max-w-md lg:max-w-lg">
                <h2 className="text-4xl font-semibold leading-tight text-primary sm:text-5xl lg:text-6xl">
                  {slide.title}
                </h2>
                <p className="mt-3 text-base text-foreground sm:text-lg lg:mt-5 lg:text-xl">
                  {slide.text}
                </p>
                <Link
                  href={slide.href}
                  tabIndex={active ? 0 : -1}
                  className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-7 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  {slide.cta} <FiArrowRight aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        );
      })}

      {/* Arrows */}
      {(["prev", "next"] as const).map((dir) => (
        <button
          key={dir}
          onClick={() => go(index + (dir === "next" ? 1 : -1))}
          aria-label={dir === "next" ? "Next slide" : "Previous slide"}
          className={`absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-primary shadow transition hover:bg-white sm:flex ${dir === "next" ? "right-4" : "left-4"}`}
        >
          {dir === "next" ? <FiChevronRight size={22} /> : <FiChevronLeft size={22} />}
        </button>
      ))}

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            className={`h-2.5 rounded-full transition-all ${i === index ? "w-6 bg-gold" : "w-2.5 bg-white/80"}`}
          />
        ))}
      </div>
    </section>
  );
}
