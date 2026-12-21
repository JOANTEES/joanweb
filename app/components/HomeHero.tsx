"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import Navigation from "./Navigation";
import KenteBand from "./KenteBand";
import { HeroHeadline, HeroSubheadline } from "./HeroCopy";
import HeroArchCarousel from "./HeroArchCarousel";
import { GRADUATE_IMAGES } from "../lib/graduate-images";
import { useSitePhotos, type Photo } from "../lib/use-site-photos";

// Queue order for the rotating arches. Index 1 starts in the centre
// (it is the LCP image), index 0 on the left, index 2 on the right.
// The built-in photos keep their hand-picked order; photos set in the
// admin Site Editor rotate in the order listed there.
const BUILT_IN_ORDER = [6, 2, 0, 3, 7, 1, 5, 4];
// Fewest photos that fill the stage (enter, left, centre, right, exit).
const MIN_PHOTOS = 5;

function heroOrder(photos: Photo[]): Photo[] {
  const isBuiltIn =
    photos.length === GRADUATE_IMAGES.length &&
    photos.every((p, i) => p.src === GRADUATE_IMAGES[i].src);
  let order = isBuiltIn ? BUILT_IN_ORDER.map((i) => photos[i]) : photos;
  while (order.length > 0 && order.length < MIN_PHOTOS) order = [...order, ...photos];
  return order;
}

export default function HomeHero() {
  const { graduates } = useSitePhotos();
  const order = useMemo(() => heroOrder(graduates), [graduates]);
  const [badge, setBadge] = useState(order[1]?.caption ?? "");
  const onCenterChange = useCallback(
    (img: Photo) => setBadge(img.caption),
    []
  );

  return (
    <section className="relative isolate overflow-hidden bg-[#0b0806] text-white">
      {/* Warm gold glow + faint woven texture */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_75%_40%,rgba(233,184,36,0.18),transparent_70%),radial-gradient(ellipse_50%_50%_at_10%_90%,rgba(200,16,46,0.12),transparent_70%)]" />
      <div className="absolute inset-0 -z-10 opacity-[0.05] bg-[repeating-linear-gradient(90deg,#E9B824_0_2px,transparent_2px_14px),repeating-linear-gradient(0deg,#E9B824_0_2px,transparent_2px_14px)]" />

      <Navigation transparent />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-16 lg:pb-20 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-10 items-center min-h-[92vh]">
        {/* Copy */}
        <div className="text-center lg:text-left">
          <p
            style={{ animationDelay: "0ms" }}
            className="hero-rise inline-flex items-center gap-3 text-[11px] sm:text-xs font-semibold tracking-[0.2em] sm:tracking-[0.35em] uppercase text-yellow-400/90"
          >
            <span className="h-2 w-10 rounded-sm bg-[linear-gradient(90deg,#0B6B3A_0_33%,#E9B824_33%_66%,#C8102E_66%)]" />
            Rooted in Kente · Class of 2026
          </p>

          <p
            style={{ animationDelay: "100ms" }}
            className="hero-rise mt-6 font-[family-name:var(--font-script)] text-4xl sm:text-5xl text-yellow-400"
          >
            Sashup with JoanTee
          </p>

          <h1
            style={{ animationDelay: "200ms" }}
            className="hero-rise mt-3 font-[family-name:var(--font-display)] text-5xl sm:text-6xl lg:text-7xl xl:text-[5.5rem] leading-[0.95] font-semibold"
          >
            <HeroHeadline />
          </h1>

          <p
            style={{ animationDelay: "400ms" }}
            className="hero-rise mt-6 text-neutral-300 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            <HeroSubheadline />
          </p>

          <div
            style={{ animationDelay: "550ms" }}
            className="hero-rise mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
          >
            <Link
              href="/sash"
              className="group inline-flex items-center justify-center gap-2 bg-gradient-to-b from-yellow-300 to-yellow-500 text-black px-9 py-4 rounded-full font-semibold tracking-wide shadow-[0_10px_40px_-10px_rgba(233,184,36,0.7)] hover:from-yellow-200 hover:to-yellow-400 transition-colors"
            >
              Create Sash
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <a
              href="#graduates"
              className="inline-flex items-center justify-center px-9 py-4 rounded-full border border-yellow-400/40 text-yellow-100 hover:border-yellow-400 hover:bg-yellow-400/5 font-medium tracking-wide transition-colors"
            >
              See our graduates
            </a>
          </div>

          <ul
            style={{ animationDelay: "750ms" }}
            className="hero-rise mt-10 flex flex-wrap justify-center lg:justify-start gap-x-8 gap-y-3 text-sm text-neutral-400"
          >
            {["Embroidered names", "Kente-inspired designs", "24–48h delivery"].map(
              (t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rotate-45 bg-yellow-400" />
                  {t}
                </li>
              )
            )}
          </ul>
        </div>

        {/* Elite triptych — photos rotate left → centre → right */}
        <div
          style={{ animationDelay: "150ms" }}
          className="hero-rise relative mx-auto w-full max-w-[560px] h-[440px] sm:h-[560px] lg:h-[640px]"
        >
          <HeroArchCarousel images={order} onCenterChange={onCenterChange} />

          {/* Badge follows the centre photo */}
          <div
            style={{ animationDelay: "900ms" }}
            className="hero-rise absolute z-40 left-1/2 -translate-x-1/2 bottom-[2%] whitespace-nowrap rounded-full bg-black/80 backdrop-blur-md border border-yellow-400/40 px-5 py-2.5 flex items-center gap-3"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[conic-gradient(#0B6B3A_0_33%,#E9B824_33%_66%,#C8102E_66%)]" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={badge}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35 }}
                className="font-[family-name:var(--font-display)] text-base sm:text-lg text-yellow-100"
              >
                {badge}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <KenteBand strip={36} />
    </section>
  );
}
