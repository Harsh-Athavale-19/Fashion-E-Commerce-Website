import { paginationRange } from "@/lib/shop-params";
import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface PaginationProps {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}

const base =
  "flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition";

export default function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} aria-label="Previous page" className={`${base} border-border hover:bg-surface`}>
          <FiChevronLeft />
        </Link>
      ) : (
        <span aria-hidden className={`${base} cursor-not-allowed border-border opacity-40`}>
          <FiChevronLeft />
        </span>
      )}

      {paginationRange(page, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className="px-1 text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${base} ${p === page ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-surface"}`}
          >
            {p}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} aria-label="Next page" className={`${base} border-border hover:bg-surface`}>
          <FiChevronRight />
        </Link>
      ) : (
        <span aria-hidden className={`${base} cursor-not-allowed border-border opacity-40`}>
          <FiChevronRight />
        </span>
      )}
    </nav>
  );
}
