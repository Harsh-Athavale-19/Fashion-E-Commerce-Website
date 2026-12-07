"use client";

import { shopUrl } from "@/lib/shop-params";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FiSearch } from "react-icons/fi";

/** Search box on the shop page. Keeps the current filters and sort. */
export default function ShopSearchBox() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get("q") ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams(searchParams.toString());
    const q = value.trim();
    if (q) params.set("q", q);
    else params.delete("q");
    params.delete("page"); // new search -> back to page 1

    router.push(shopUrl(params));
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="mb-6 flex gap-3">
      <div className="flex h-12 flex-1 items-center gap-3 rounded-lg border border-border bg-background px-4 focus-within:border-primary">
        <FiSearch className="shrink-0 text-muted-foreground" />
        <input
          type="search"
          value={value}
          maxLength={100}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search products..."
          aria-label="Search products"
          className="h-full w-full bg-transparent outline-none placeholder:text-muted-foreground"
        />
      </div>
      <button
        type="submit"
        className="h-12 rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        Search
      </button>
    </form>
  );
}
