"use client";

import Image from "next/image";
import SlideRow from "./SlideRow";
import type { SashGroupKey } from "../lib/sash-groups";
import { GRADUATE_IMAGES, GROUP_IMAGES } from "../lib/graduate-images";
import { SASH_IMAGES } from "../lib/sash-images";

type Photo = { src: string; alt: string; caption: string; blur?: string; pos?: string };

const COLLECTIONS: Array<{
  id: string;
  eyebrow: string;
  title: string;
  blurb: string;
  photos: Photo[];
  /** colour group this look matches */
  group: SashGroupKey;
}> = [
  {
    id: "pharmacy-sashes",
    eyebrow: "Collection",
    title: "Pharmacy Sashes",
    blurb: "Black and crimson stoles with the Rx emblem, your name and your year.",
    photos: [GROUP_IMAGES[0], ...GRADUATE_IMAGES].map((g) => ({ src: g.src, alt: g.alt, caption: g.caption, blur: g.blurDataURL })),
    group: "wine",
  },
  {
    id: "law-sashes",
    eyebrow: "Collection",
    title: "Law Sashes",
    blurb: "Black and gold with the scales of justice — made for the bar.",
    photos: [
      { src: GROUP_IMAGES[1].src, alt: GROUP_IMAGES[1].alt, caption: GROUP_IMAGES[1].caption, blur: GROUP_IMAGES[1].blurDataURL, pos: "object-center" },
      { src: SASH_IMAGES[0].src, alt: "Law graduate in a kente Bachelor of Laws Class of 2026 sash", caption: "Bachelor of Laws" },
    ],
    group: "gold",
  },
  {
    id: "kente-sashes",
    eyebrow: "Collection",
    title: "Kente Sashes",
    blurb: "Woven kente in red, gold and green — heritage you can wear across the stage.",
    photos: SASH_IMAGES.map((s) => ({ src: s.src, alt: s.alt, caption: s.caption })),
    group: "heritage",
  },
];

export default function PhotoCollections({
  onShop,
}: {
  /** Select a colour group in the product list below. */
  onShop: (group: SashGroupKey) => void;
}) {
  return (
    <section className="bg-black py-14 border-b border-white/5 space-y-16">
      {COLLECTIONS.map((c, ci) => (
        <div key={c.id} id={c.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-yellow-400 text-xs font-semibold tracking-[0.3em] uppercase mb-2">
                {c.eyebrow}
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl md:text-5xl text-white">
                {c.title}
              </h2>
              <p className="mt-2 text-neutral-400 max-w-xl">{c.blurb}</p>
            </div>
            <button
              type="button"
              onClick={() => onShop(c.group)}
              className="self-start sm:self-auto shrink-0 border border-yellow-400/40 hover:border-yellow-400 text-yellow-100 px-6 py-3 text-sm font-semibold uppercase tracking-wide transition-colors"
            >
              Shop this look
            </button>
          </div>

          <SlideRow label={c.title} autoplay={c.photos.length > 3 ? 3800 + ci * 500 : 0}>
            {c.photos.map((p) => (
              <figure
                key={p.src}
                className="group relative shrink-0 snap-start w-[70%] sm:w-[42%] md:w-[30%] lg:w-[23%] aspect-[3/4] overflow-hidden rounded-xl border border-white/10 bg-neutral-900"
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  loading="lazy"
                  quality={68}
                  sizes="(max-width: 640px) 70vw, (max-width: 768px) 42vw, (max-width: 1024px) 30vw, 300px"
                  placeholder={p.blur ? "blur" : "empty"}
                  blurDataURL={p.blur}
                  className={`object-cover ${p.pos ?? "object-[center_20%]"} transition-transform duration-700 group-hover:scale-105`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <figcaption className="absolute bottom-3 left-3 right-3 font-[family-name:var(--font-display)] text-lg text-white">
                  {p.caption}
                </figcaption>
              </figure>
            ))}
          </SlideRow>
        </div>
      ))}
    </section>
  );
}
