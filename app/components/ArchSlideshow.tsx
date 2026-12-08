"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { GRADUATE_IMAGES } from "../lib/graduate-images";

type Grad = (typeof GRADUATE_IMAGES)[number];

type ArchSlideshowProps = {
  images: readonly Grad[];
  /** ms between slides */
  interval?: number;
  /** ms before the first change, so neighbouring arches don't flip together */
  delay?: number;
  sizes: string;
  priority?: boolean;
  objectPosition?: string;
  onChange?: (img: Grad) => void;
};

/**
 * Crossfading photo stack for the hero arches. Only the current, previous
 * (fading out) and next (preloading) images are mounted, and the next one is
 * not requested until after first paint, so it stays light.
 */
export default function ArchSlideshow({
  images,
  interval = 5200,
  delay = 0,
  sizes,
  priority = false,
  objectPosition = "object-[center_20%]",
  onChange,
}: ArchSlideshowProps) {
  const total = images.length;
  const [tick, setTick] = useState(0);
  const [ready, setReady] = useState(false);
  const index = tick % total;

  useEffect(() => {
    if (total < 2) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const warm = setTimeout(() => setReady(true), 1500);
    const start = setTimeout(() => {
      setTick((t) => t + 1);
      id = setInterval(() => setTick((t) => t + 1), interval);
    }, interval + delay);
    return () => {
      clearTimeout(warm);
      clearTimeout(start);
      if (id) clearInterval(id);
    };
  }, [interval, delay, total]);

  useEffect(() => {
    onChange?.(images[index]);
  }, [index, images, onChange]);

  const prev = (index - 1 + total) % total;
  const next = (index + 1) % total;

  return (
    <>
      {images.map((img, i) => {
        const isCurrent = i === index;
        const mounted =
          isCurrent || (ready && (i === next || (i === prev && tick > 0)));
        if (!mounted) return null;
        return (
          <div
            key={img.src}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${
              isCurrent ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={img.src}
              alt={isCurrent ? img.alt : ""}
              fill
              priority={priority && i === 0}
              fetchPriority={priority && i === 0 ? "high" : "low"}
              sizes={sizes}
              quality={72}
              placeholder="blur"
              blurDataURL={img.blurDataURL}
              // slow "Ken Burns" push-in while showing, eases back when hidden
              style={{
                transform: isCurrent && ready ? "scale(1.09)" : "scale(1)",
                transition: `transform ${interval + 1400}ms ease-out`,
              }}
              className={`object-cover will-change-transform ${objectPosition}`}
            />
          </div>
        );
      })}
    </>
  );
}
