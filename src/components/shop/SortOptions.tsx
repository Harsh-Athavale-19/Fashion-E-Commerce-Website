"use client";
import { shopUrl } from "@/lib/shop-params";
import { useRouter, useSearchParams } from "next/navigation";

export default function SortOptions() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? "newest";
  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", value);
    params.delete("page"); // a new sort order starts again from page 1

    router.replace(shopUrl(params));
  };
  return (
    <div className="flex justify-between items-center text-base sm:text-2xl mb-4">
      <h1 className="font-heading font-semibold text-primary">Shop</h1>

      <select
        value={sort}
        onChange={(e) => handleSortChange(e.target.value)}
        className="rounded-lg border border-border bg-white p-3 text-sm"
      >
        <option value="low-high">Sort By: Price (Low To High)</option>
        <option value="high-low">Sort By: Price (High To Low)</option>
        <option value="newest">Sort By: Newest</option>
        <option value="oldest">Sort By: Oldest</option>
      </select>
    </div>
  );
}
