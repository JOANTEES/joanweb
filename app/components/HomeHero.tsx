"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import Navigation from "./Navigation";
import KenteBand from "./KenteBand";
import ArchSlideshow from "./ArchSlideshow";
import { GRADUATE_IMAGES } from "../lib/graduate-images";

// Each arch rotates through its own set; the strongest studio portrait
// leads the centre (it is the LCP image and loads with priority).
const G = GRADUATE_IMAGES;
const CENTER_SET = [G[2], G[1], G[3]]; // gown + stole, stole pose, purple gown
const LEFT_SET = [G[6], G[4], G[7]]; // seated stole, sash close-up, brown suit
const RIGHT_SET = [G[0], G[5], G[4]]; // kente dress, grey suit, sash close-up


export default function HomeHero() {
  const [badge, setBadge] = useState(CENTER_SET[0].caption as string);
  const onCenterChange = useCallback(
    (img: (typeof G)[number]) => setBadge(img.caption),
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
            Wear your{" "}
            <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-amber-600">
              heritage.
            </span>
            <br />
            Own your moment.
          </h1>

          <p
            style={{ animationDelay: "400ms" }}
            className="hero-rise mt-6 text-neutral-300 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            Custom graduation sashes and stoles in the colours of home — your
            name, your school, your story, embroidered for the day you&apos;ve
            earned.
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

        {/* Elite triptych — each arch rotates through graduates */}
        <div
          style={{ animationDelay: "150ms" }}
          className="hero-rise relative mx-auto w-full max-w-[560px] h-[440px] sm:h-[560px] lg:h-[640px]"
        >
          {/* Left */}
          <div className="absolute left-0 top-[18%] w-[34%] animate-arch-float">
            <figure className="relative aspect-[3/4.4] rounded-t-full overflow-hidden ring-1 ring-yellow-400/40 shadow-2xl shadow-black/60 bg-neutral-900">
              <ArchSlideshow
                images={LEFT_SET}
                interval={5600}
                delay={1800}
                sizes="(max-width: 640px) 34vw, 200px"
              />
            </figure>
          </div>

          {/* Right */}
          <div className="absolute right-0 top-[10%] w-[34%] animate-arch-float-delayed">
            <figure className="relative aspect-[3/4.4] rounded-t-full overflow-hidden ring-1 ring-yellow-400/40 shadow-2xl shadow-black/60 bg-neutral-900">
              <ArchSlideshow
                images={RIGHT_SET}
                interval={5600}
                delay={3600}
                sizes="(max-width: 640px) 34vw, 200px"
                objectPosition="object-[center_25%]"
              />
            </figure>
          </div>

          {/* Centre (LCP) */}
          <figure className="absolute left-1/2 top-0 -translate-x-1/2 w-[48%] h-[88%] rounded-t-full overflow-hidden p-[3px] bg-gradient-to-b from-yellow-200 via-yellow-500 to-amber-700 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
            <div className="relative h-full w-full rounded-t-full overflow-hidden bg-neutral-900">
              <ArchSlideshow
                images={CENTER_SET}
                interval={5600}
                priority
                sizes="(max-width: 640px) 48vw, 280px"
                objectPosition="object-[center_15%]"
                onChange={onCenterChange}
              />
            </div>
          </figure>

          {/* Badge follows the centre photo */}
          <div
            style={{ animationDelay: "900ms" }}
            className="hero-rise absolute left-1/2 -translate-x-1/2 bottom-[2%] whitespace-nowrap rounded-full bg-black/80 backdrop-blur-md border border-yellow-400/40 px-5 py-2.5 flex items-center gap-3"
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
