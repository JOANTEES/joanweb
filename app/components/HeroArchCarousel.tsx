"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { GRADUATE_IMAGES } from "../lib/graduate-images";

type Grad = (typeof GRADUATE_IMAGES)[number];

type Slot = {
  left: string;
  top: string;
  width: string;
  height: string;
  opacity: number;
  z: number;
  dim: boolean;
};

// Positions inside the stage. Photos travel enter → left → centre → right → exit.
const ENTER: Slot = { left: "-14%", top: "26%", width: "26%", height: "40%", opacity: 0, z: 0, dim: true };
const LEFT: Slot = { left: "0%", top: "18%", width: "34%", height: "52%", opacity: 1, z: 10, dim: true };
const CENTER: Slot = { left: "26%", top: "0%", width: "48%", height: "88%", opacity: 1, z: 30, dim: false };
const RIGHT: Slot = { left: "66%", top: "10%", width: "34%", height: "52%", opacity: 1, z: 10, dim: true };
const EXIT: Slot = { left: "88%", top: "22%", width: "26%", height: "40%", opacity: 0, z: 0, dim: true };

type HeroArchCarouselProps = {
  images: readonly Grad[];
  interval?: number;
  onCenterChange?: (img: Grad) => void;
};

/**
 * Three arches that rotate: every few seconds each photo slides one place to
 * the right (left → centre → right), the right one drifts out and the next
 * photo slides in on the left. Only the five photos near the stage are
 * mounted, so the rest of the set isn't downloaded until it's needed.
 */
export default function HeroArchCarousel({
  images,
  interval = 4200,
  onCenterChange,
}: HeroArchCarouselProps) {
  const n = images.length;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || n < 4) return;
    const id = setInterval(() => setTick((t) => t + 1), interval);
    return () => clearInterval(id);
  }, [interval, n]);

  // position of image i in the queue: 0 = left, 1 = centre, 2 = right
  const posOf = (i: number) => (((i + tick) % n) + n) % n;

  useEffect(() => {
    const centre = images.findIndex((_, i) => posOf(i) === 1);
    if (centre >= 0) onCenterChange?.(images[centre]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  return (
    <>
      {images.map((img, i) => {
        const p = posOf(i);
        const slot =
          p === 0 ? LEFT : p === 1 ? CENTER : p === 2 ? RIGHT : p === 3 ? EXIT : p === n - 1 ? ENTER : null;
        if (!slot) return null;
        const isCenter = p === 1;
        return (
          <figure
            key={img.src}
            aria-hidden={!isCenter}
            className="absolute rounded-t-full p-[3px] bg-gradient-to-b from-yellow-200 via-yellow-500 to-amber-700 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] transition-[left,top,width,height,opacity] duration-[1100ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
            style={{
              left: slot.left,
              top: slot.top,
              width: slot.width,
              height: slot.height,
              opacity: slot.opacity,
              zIndex: slot.z,
            }}
          >
            <div className="relative h-full w-full rounded-t-full overflow-hidden bg-neutral-900">
              <Image
                src={img.src}
                alt={isCenter ? img.alt : ""}
                fill
                priority={tick === 0 && p === 1}
                fetchPriority={tick === 0 && p === 1 ? "high" : "low"}
                sizes="(max-width: 640px) 48vw, 280px"
                quality={72}
                placeholder="blur"
                blurDataURL={img.blurDataURL}
                className="object-cover object-[center_18%]"
              />
              {/* side arches sit slightly back */}
              <div
                className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-[1100ms] ${
                  slot.dim ? "opacity-35" : "opacity-0"
                }`}
              />
            </div>
          </figure>
        );
      })}
    </>
  );
}
