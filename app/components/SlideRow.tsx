"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type SlideRowProps = {
  children: ReactNode;
  /** Auto-advance every N ms (0 = off). Pauses on hover/touch/focus. */
  autoplay?: number;
  className?: string;
  label: string;
};

/**
 * Horizontal slideshow: native scroll-snap (swipe on phones), arrow buttons,
 * optional gentle autoplay that loops back to the start. No libraries.
 */
export default function SlideRow({ children, autoplay = 0, className = "", label }: SlideRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const amount = first ? first.offsetWidth + 20 : el.clientWidth * 0.8;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else el.scrollBy({ left: dir * amount, behavior: "smooth" });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, children]);

  useEffect(() => {
    if (!autoplay || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      // only move when the row is actually on screen
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) step(1);
    }, autoplay);
    return () => clearInterval(id);
  }, [autoplay, paused, step]);

  const btn =
    "absolute top-1/2 -translate-y-1/2 z-10 hidden sm:flex h-11 w-11 items-center justify-center rounded-full border border-yellow-400/40 bg-black/70 backdrop-blur text-yellow-100 hover:border-yellow-400 hover:text-yellow-300 transition disabled:opacity-0 disabled:pointer-events-none";

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <button type="button" aria-label={`Previous — ${label}`} onClick={() => step(-1)} disabled={!canPrev} className={`${btn} -left-3`}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <div
        ref={ref}
        onScroll={update}
        role="region"
        aria-label={label}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <button type="button" aria-label={`Next — ${label}`} onClick={() => step(1)} disabled={!canNext && !autoplay} className={`${btn} -right-3`}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
