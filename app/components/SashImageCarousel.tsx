"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useSitePhotos } from "../lib/use-site-photos";

type SashImageCarouselProps = {
  intervalMs?: number;
  className?: string;
  objectPosition?: string;
  overlayClassName?: string;
};

/**
 * Crossfading background carousel.
 *
 * Only three slides are mounted at a time — the previous one (fading out),
 * the current one, and the next one (preloading at opacity 0). This keeps the
 * first paint to a single image instead of downloading every slide up front,
 * and lets next/image serve the optimized AVIF/WebP for the upcoming slide.
 */
export default function SashImageCarousel({
  intervalMs = 4500,
  className = "absolute inset-0",
  objectPosition = "object-[center_20%]",
  overlayClassName = "absolute inset-0 bg-black/60",
}: SashImageCarouselProps) {
  const { sash: SASH_IMAGES } = useSitePhotos();
  const total = SASH_IMAGES.length;
  // Monotonic tick count; index wraps, tick tells us whether a "previous"
  // slide actually exists yet (so we don't fetch the last slide on load).
  const [tick, setTick] = useState(0);
  const index = tick % total;
  // Don't fetch the 2nd slide until the first has had a chance to paint.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const warm = setTimeout(() => setReady(true), 1200);
    const id = setInterval(() => {
      setTick((t) => t + 1);
    }, intervalMs);
    return () => {
      clearTimeout(warm);
      clearInterval(id);
    };
  }, [intervalMs, total]);

  const prev = (index - 1 + total) % total;
  const next = (index + 1) % total;

  return (
    <div className={className}>
      {SASH_IMAGES.map((image, i) => {
        const isCurrent = i === index;
        const mounted =
          isCurrent || (ready && (i === next || (i === prev && tick > 0)));
        if (!mounted) return null;
        return (
          <div
            key={image.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isCurrent ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={!isCurrent}
          >
            <Image
              src={image.src}
              alt={isCurrent ? image.alt : ""}
              fill
              priority={i === 0}
              fetchPriority={i === 0 ? "high" : "low"}
              quality={65}
              sizes="100vw"
              className={`object-cover ${objectPosition}`}
            />
          </div>
        );
      })}
      {overlayClassName ? <div className={overlayClassName} /> : null}
    </div>
  );
}
