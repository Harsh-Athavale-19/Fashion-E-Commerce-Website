import type { Category } from "@/generated/prisma/enums";
import {
  CATEGORY_LABEL,
  PRODUCT_TYPE_LABEL,
  TYPES_BY_CATEGORY,
  categoryTileImage,
  shopLink,
} from "@/lib/catalog";
import Image from "next/image";
import Link from "next/link";
import ScrollRow from "./ScrollRow";

/** One scrollable row of category tiles (square product photos). */
export default function CategoryRow({ category }: { category: Category }) {
  const label = CATEGORY_LABEL[category];
  return (
    <div>
      <div className="mb-4 flex items-end justify-between">
        <h3 className="font-heading text-2xl font-semibold">{label}</h3>
        <Link
          href={category === "MEN" ? "/men" : "/women"}
          className="text-sm font-medium text-accent hover:underline"
        >
          View all {label}
        </Link>
      </div>

      <ScrollRow label={label}>
        {TYPES_BY_CATEGORY[category].map((type) => (
          <li key={type} className="w-32 shrink-0 snap-start sm:w-36 lg:w-40">
            <Link
              href={shopLink(category, type)}
              className="group block overflow-hidden rounded-xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-square">
                <Image
                  src={categoryTileImage(category, type)}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <p className="py-2.5 text-center text-sm font-medium">
                {PRODUCT_TYPE_LABEL[type]}
              </p>
            </Link>
          </li>
        ))}
      </ScrollRow>
    </div>
  );
}
