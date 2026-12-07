"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface ScrollRowProps {
  /** Used in the arrow buttons' accessible names, e.g. "Men". */
  label: string;
  children: React.ReactNode;
}

/**
 * The same horizontally scrolling row of tiles as before (swipe on mobile),
 * plus left/right arrows on larger screens, where there is no touch swipe and
 * the scrollbar is hidden. Arrows only show while there is more to scroll.
 */
export default function ScrollRow({ label, children }: ScrollRowProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    // Also fires once on start, so the arrows are right on first render.
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [update]);

  const scrollByPage = (direction: 1 | -1) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const arrowClass =
    "absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-white/95 text-primary shadow-md transition hover:bg-white md:flex";

  return (
    <div className="relative">
      <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" ref={listRef}>
        {children}
      </ul>

      {canPrev && (
        <button
          type="button"
          onClick={() => scrollByPage(-1)}
          aria-label={`Scroll ${label} categories left`}
          className={`${arrowClass} left-2`}
        >
          <FiChevronLeft size={20} />
        </button>
      )}
      {canNext && (
        <button
          type="button"
          onClick={() => scrollByPage(1)}
          aria-label={`Scroll ${label} categories right`}
          className={`${arrowClass} right-2`}
        >
          <FiChevronRight size={20} />
        </button>
      )}
    </div>
  );
}
