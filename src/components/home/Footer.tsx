import {
  CATEGORY_LABEL,
  PRODUCT_TYPE_LABEL,
  TYPES_BY_CATEGORY,
  shopLink,
} from "@/lib/catalog";
import Image from "next/image";
import Link from "next/link";
import Newsletter from "./Newsletter";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About Us" },
  { href: "/faq", label: "FAQs" },
  { href: "/returns", label: "Returns" },
  { href: "/contact", label: "Contact" },
  { href: "/account/orders", label: "Track Order" },
];

const colTitle = "font-heading text-lg font-semibold text-foreground";
const linkClass = "text-sm text-muted-foreground transition hover:text-gold";

export default function Footer() {
  return (
    <footer className="mt-16">
      <Newsletter />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" aria-label="Fashion home">
            <Image
              src="/images/logo/logo.webp"
              alt="Fashion"
              width={900}
              height={324}
              className="h-14 w-auto"
            />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
            Fashion: where style meets elegance. Discover the latest trends in
            men&apos;s and women&apos;s clothing.
          </p>
        </div>

        <nav aria-label="Quick links">
          <h3 className={colTitle}>Quick Links</h3>
          <ul className="mt-4 space-y-3">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {(["MEN", "WOMEN"] as const).map((category) => (
          <nav key={category} aria-label={`${CATEGORY_LABEL[category]} categories`}>
            <h3 className={colTitle}>{CATEGORY_LABEL[category]}</h3>
            <ul className="mt-4 space-y-3">
              {TYPES_BY_CATEGORY[category].slice(0, 6).map((type) => (
                <li key={type}>
                  <Link href={shopLink(category, type)} className={linkClass}>
                    {PRODUCT_TYPE_LABEL[type]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={category === "MEN" ? "/men" : "/women"}
                  className="text-sm font-medium text-foreground transition hover:text-gold"
                >
                  View all
                </Link>
              </li>
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-sm text-muted-foreground sm:px-6 md:flex-row lg:px-8">
          <p>&copy; {new Date().getFullYear()} Fashion. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/terms" className="hover:text-gold">Terms &amp; Conditions</Link>
            <Link href="/privacy-policy" className="hover:text-gold">Privacy Policy</Link>
            <Link href="/cookies" className="hover:text-gold">Cookies</Link>
            <Link href="/admin-demo" className="hover:text-gold">Admin Panel Demo</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
