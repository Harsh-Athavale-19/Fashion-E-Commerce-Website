"use client";
import type { Category, ProductType } from "@/generated/prisma/enums";
import {
  ALL_PRODUCT_TYPES,
  CATEGORY_LABEL,
  PRODUCT_TYPE_LABEL,
  TYPES_BY_CATEGORY,
} from "@/lib/catalog";
import { shopUrl } from "@/lib/shop-params";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { RiArrowRightDoubleFill } from "react-icons/ri";

const categories: { label: string; value: Category }[] = (
  Object.keys(CATEGORY_LABEL) as Category[]
).map((value) => ({ label: CATEGORY_LABEL[value], value }));

const priceInputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-foreground outline-none focus:border-primary";

export default function FilterOptions() {
  const [showFilter, setShowFilter] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCategories =
    searchParams.get("category")?.split(",").filter(Boolean) ?? [];
  const selectedTypes =
    searchParams.get("productType")?.split(",").filter(Boolean) ?? [];
  // Show only the types that exist for the chosen category (all when none chosen).
  const productTypes: ProductType[] =
    selectedCategories.length === 0
      ? ALL_PRODUCT_TYPES
      : ALL_PRODUCT_TYPES.filter((type) =>
          selectedCategories.some((c) =>
            TYPES_BY_CATEGORY[c as Category]?.includes(type),
          ),
        );
  const inStock = searchParams.get("inStock") === "1";
  const minParam = searchParams.get("minPrice") ?? "";
  const maxParam = searchParams.get("maxPrice") ?? "";

  const hasFilters =
    selectedCategories.length > 0 ||
    selectedTypes.length > 0 ||
    inStock ||
    minParam !== "" ||
    maxParam !== "";

  // Any filter change starts again from page 1.
  const navigate = (params: URLSearchParams) => {
    params.delete("page");
    router.replace(shopUrl(params));
  };

  const toggleFilter = (key: "category" | "productType", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const values = params.get(key)?.split(",").filter(Boolean) ?? [];
    const updatedValues = values.includes(value)
      ? values.filter((v) => v !== value)
      : [...values, value];

    if (updatedValues.length === 0) {
      params.delete(key);
    } else {
      params.set(key, updatedValues.join(","));
    }

    navigate(params);
  };

  const toggleInStock = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (inStock) params.delete("inStock");
    else params.set("inStock", "1");
    navigate(params);
  };

  const applyPrice = (min: string, max: string) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, raw] of [
      ["minPrice", min],
      ["maxPrice", max],
    ] as const) {
      const n = Number(raw);
      if (raw.trim() !== "" && Number.isFinite(n) && n >= 0) params.set(key, String(n));
      else params.delete(key);
    }
    navigate(params);
  };

  // Clear filters but keep the search words and the sort order.
  const clearFilters = () => {
    const params = new URLSearchParams();
    const q = searchParams.get("q");
    const sort = searchParams.get("sort");
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    navigate(params);
  };

  return (
    <aside className="w-full sm:min-w-60 sm:max-w-60">
      <button
        onClick={() => setShowFilter((prev) => !prev)}
        className="mb-4 flex items-center gap-2 font-heading text-xl font-semibold sm:cursor-default"
      >
        FILTERS
        <RiArrowRightDoubleFill
          className={`transition-transform duration-300 sm:hidden ${showFilter ? "rotate-90" : ""} `}
        />
      </button>

      {/* Filters */}
      <div className={`space-y-6 sm:block ${showFilter ? "block" : "hidden"} `}>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="text-sm font-medium text-primary hover:underline"
          >
            Clear all filters
          </button>
        )}

        {/* Categories */}
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="mb-4 text-sm font-semibold tracking-wide">
            CATEGORIES
          </h3>

          <div className="space-y-3 text-sm text-muted-foreground ">
            {categories.map((category) => (
              <label key={category.value} className="flex items-center gap-3">
                <input
                  checked={selectedCategories.includes(category.value)}
                  onChange={() => toggleFilter("category", category.value)}
                  type="checkbox"
                />
                <span>{category.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Product Types */}
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="mb-4 text-sm font-semibold tracking-wide">TYPE</h3>

          <div className="space-y-3 text-sm text-muted-foreground ">
            {productTypes.map((type) => (
              <label key={type} className="flex items-center gap-3">
                <input
                  checked={selectedTypes.includes(type)}
                  onChange={() => toggleFilter("productType", type)}
                  type="checkbox"
                />
                <span>{PRODUCT_TYPE_LABEL[type]}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price (remounts when the URL values change, e.g. "Clear all") */}
        <PriceFilter
          key={`${minParam}-${maxParam}`}
          initialMin={minParam}
          initialMax={maxParam}
          onApply={applyPrice}
        />

        {/* Availability */}
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="mb-4 text-sm font-semibold tracking-wide">
            AVAILABILITY
          </h3>
          <label className="flex items-center gap-3 text-sm text-muted-foreground">
            <input checked={inStock} onChange={toggleInStock} type="checkbox" />
            <span>In stock only</span>
          </label>
        </div>
      </div>
    </aside>
  );
}

function PriceFilter({
  initialMin,
  initialMax,
  onApply,
}: {
  initialMin: string;
  initialMax: string;
  onApply: (min: string, max: string) => void;
}) {
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onApply(min, max);
      }}
      className="rounded-xl border border-border bg-white p-5"
    >
      <h3 className="mb-4 text-sm font-semibold tracking-wide">PRICE (₹)</h3>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          inputMode="decimal"
          placeholder="Min"
          aria-label="Minimum price"
          value={min}
          onChange={(e) => setMin(e.target.value)}
          className={priceInputClass}
        />
        <span className="text-muted-foreground">–</span>
        <input
          type="number"
          min={0}
          inputMode="decimal"
          placeholder="Max"
          aria-label="Maximum price"
          value={max}
          onChange={(e) => setMax(e.target.value)}
          className={priceInputClass}
        />
      </div>
      <button
        type="submit"
        className="mt-3 h-10 w-full rounded-lg border border-border text-sm font-medium transition hover:bg-surface"
      >
        Apply
      </button>
    </form>
  );
}
