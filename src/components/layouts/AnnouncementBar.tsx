import Link from "next/link";
import { FiTruck } from "react-icons/fi";

/** Thin navy strip above the navbar. Wording matches lib/shipping.ts rules. */
export default function AnnouncementBar() {
  return (
    <div className="bg-primary text-xs text-primary-foreground">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <p className="flex min-w-0 items-center gap-2">
          <FiTruck aria-hidden className="shrink-0" />
          <span className="truncate">
            Free delivery in Mumbai · Free shipping above ₹500 in nearby areas
          </span>
        </p>
        <nav className="hidden items-center gap-4 sm:flex" aria-label="Quick links">
          <Link href="/account/orders" className="hover:text-gold">
            Track Order
          </Link>
          <span aria-hidden className="h-3 w-px bg-white/30" />
          <Link href="/contact" className="hover:text-gold">
            Help
          </Link>
        </nav>
      </div>
    </div>
  );
}
