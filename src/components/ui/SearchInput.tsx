"use client";

import { shopUrl } from "@/lib/shop-params";
import { useSearchStore } from "@/store/search-store";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { FiX } from "react-icons/fi";

export default function SearchInput() {
  const { isOpen, closeSearch } = useSearchStore();
  const router = useRouter();
  const [value, setValue] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;

    closeSearch();
    setValue("");
    router.push(shopUrl(new URLSearchParams({ q })));
  };

  return (
    <div className="border-b border-border bg-surface py-5">
      <div className="mx-auto w-full max-w-5xl px-6">
        <form
          role="search"
          onSubmit={handleSubmit}
          className="rounded-xl border border-border bg-background"
        >
          {/* Search Input */}
          <div className="flex h-14 items-center gap-4 px-5">
            <FaSearch className="shrink-0 text-muted-foreground" size={18} />
            <input
              autoFocus
              type="text"
              value={value}
              maxLength={100}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && closeSearch()}
              aria-label="Search products"
              placeholder="Search Products..."
              className="h-full w-full bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
            />
            <button
              onClick={() => closeSearch()}
              type="button"
              aria-label="Close search"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground"
            >
              <FiX size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
