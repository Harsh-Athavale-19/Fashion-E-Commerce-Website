"use client";

import {
  CATEGORY_LABEL,
  PRODUCT_TYPE_LABEL,
  TYPES_BY_CATEGORY,
  shopLink,
} from "@/lib/catalog";
import { useSearchStore } from "@/store/search-store";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FiChevronDown, FiMenu, FiX } from "react-icons/fi";
import { IoBagOutline, IoHeartOutline, IoPersonOutline, IoSearch } from "react-icons/io5";
import CartCount from "./CartCount";
import WishlistCount from "./WishlistCount";

const MEGA = [
  {
    category: "MEN" as const,
    href: "/men",
    image: "/images/banner/for-him.webp",
    blurb: "Modern looks. Timeless appeal.",
  },
  {
    category: "WOMEN" as const,
    href: "/women",
    image: "/images/banner/for-her.webp",
    blurb: "Grace in every detail.",
  },
];

const plainLinks = [
  { href: "/shop?sort=newest", label: "New Arrivals", match: "/shop" },
  { href: "/shop", label: "Shop", match: "/shop" },
  { href: "/about", label: "About", match: "/about" },
  { href: "/contact", label: "Contact", match: "/contact" },
];

const iconBtn =
  "rounded-full p-2 text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-gold";

export default function Navbar() {
  const { openSearch } = useSearchStore();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const linkClass = (active: boolean) =>
    `relative py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-gold after:transition-transform after:duration-300 ${
      active
        ? "text-foreground after:scale-x-100"
        : "text-foreground/75 hover:text-foreground after:scale-x-0 hover:after:scale-x-100"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link href="/" aria-label="Fashion home" className="shrink-0">
          <Image
            src="/images/logo/logo.webp"
            alt="Fashion"
            width={900}
            height={324}
            priority
            className="h-12 w-auto"
          />
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden h-full items-center gap-8 lg:flex">
          <li className="flex h-full items-center">
            <Link href="/" className={linkClass(pathname === "/")}>
              Home
            </Link>
          </li>

          {MEGA.map((group) => {
            const label = CATEGORY_LABEL[group.category];
            const active = pathname === group.href;
            return (
              <li key={group.category} className="group static flex h-full items-center">
                <Link href={group.href} className={`${linkClass(active)} inline-flex items-center gap-1`}>
                  {label}
                  <FiChevronDown
                    aria-hidden
                    size={14}
                    className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180"
                  />
                </Link>

                {/* Mega menu: opens on hover and on keyboard focus */}
                <div className="invisible absolute inset-x-0 top-full z-0 border-b border-border bg-background opacity-0 shadow-lg transition-[opacity,visibility] delay-150 duration-200 group-hover:visible group-hover:z-10 group-hover:opacity-100 group-hover:delay-0 group-focus-within:visible group-focus-within:z-10 group-focus-within:opacity-100 group-focus-within:delay-0">
                  <div className="mx-auto grid max-w-7xl grid-cols-[1fr_320px] gap-10 px-8 py-8">
                    <div>
                      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-gold">
                        Shop {label}
                      </p>
                      <ul className="grid grid-cols-3 gap-x-8 gap-y-3">
                        {TYPES_BY_CATEGORY[group.category].map((type) => (
                          <li key={type}>
                            <Link
                              href={shopLink(group.category, type)}
                              className="text-sm text-foreground/80 transition hover:text-gold"
                            >
                              {PRODUCT_TYPE_LABEL[type]}
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link
                            href={shopLink(group.category)}
                            className="text-sm font-semibold text-foreground transition hover:text-gold"
                          >
                            View all →
                          </Link>
                        </li>
                      </ul>
                    </div>
                    <Link
                      href={group.href}
                      className="relative block aspect-4/3 overflow-hidden rounded-xl"
                    >
                      <Image
                        src={group.image}
                        alt=""
                        fill
                        sizes="320px"
                        className="object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-primary/80 to-transparent p-4 font-heading text-lg text-white">
                        {group.blurb}
                      </span>
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}

          {plainLinks.map((link) => (
            <li key={link.label} className="flex h-full items-center">
              <Link
                href={link.href}
                className={linkClass(
                  link.label === "Shop"
                    ? pathname === "/shop"
                    : link.label === "New Arrivals"
                      ? false
                      : pathname === link.match,
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => openSearch()}
            aria-label="Search products"
            className={iconBtn}
          >
            <IoSearch size={22} />
          </button>
          <Link href="/wishlist" aria-label="Wishlist" className={`${iconBtn} relative hidden sm:inline-flex`}>
            <IoHeartOutline size={23} />
            <WishlistCount />
          </Link>
          <Link href="/account" aria-label="My account" className={iconBtn}>
            <IoPersonOutline size={22} />
          </Link>
          <Link href="/cart" aria-label="Cart" className={`${iconBtn} relative`}>
            <IoBagOutline size={23} />
            <CartCount />
          </Link>
          <button
            className={`${iconBtn} lg:hidden`}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((v) => !v)}
          >
            {isOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="max-h-[calc(100dvh-6.75rem)] overflow-y-auto border-t border-border bg-background lg:hidden">
          <ul className="flex flex-col px-4 py-3">
            <li>
              <Link
                href="/"
                onClick={() => setIsOpen(false)}
                className="block rounded-md px-2 py-3 font-medium"
              >
                Home
              </Link>
            </li>

            {MEGA.map((group) => {
              const label = CATEGORY_LABEL[group.category];
              const expanded = openGroup === group.category;
              return (
                <li key={group.category} className="border-t border-border/60">
                  <button
                    onClick={() => setOpenGroup(expanded ? null : group.category)}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between px-2 py-3 font-medium"
                  >
                    {label}
                    <FiChevronDown
                      className={`transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  {expanded && (
                    <ul className="grid grid-cols-2 gap-x-4 pb-3 pl-4">
                      <li className="col-span-2">
                        <Link
                          href={group.href}
                          onClick={() => setIsOpen(false)}
                          className="block py-2 text-sm font-semibold text-gold"
                        >
                          Explore {label}
                        </Link>
                      </li>
                      {TYPES_BY_CATEGORY[group.category].map((type) => (
                        <li key={type}>
                          <Link
                            href={shopLink(group.category, type)}
                            onClick={() => setIsOpen(false)}
                            className="block py-2 text-sm text-muted-foreground"
                          >
                            {PRODUCT_TYPE_LABEL[type]}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}

            <li className="border-t border-border/60 sm:hidden">
              <Link
                href="/wishlist"
                onClick={() => setIsOpen(false)}
                className="block rounded-md px-2 py-3 font-medium"
              >
                Wishlist
              </Link>
            </li>
            {plainLinks.map((link) => (
              <li key={link.label} className="border-t border-border/60">
                <Link
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-md px-2 py-3 font-medium"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
