"use client";

import Image from "next/image";
import Link from "next/link";
import { blurProps, useSitePhotos } from "../lib/use-site-photos";

type GraduatesShowcaseProps = {
  /** Show the "Create Sash" call to action under the grid. */
  showCta?: boolean;
  className?: string;
};

/**
 * Masonry wall of real graduates wearing our sashes.
 * Pure CSS (no JS animation) so it stays cheap: images are lazy-loaded,
 * served responsive via next/image, and show an inline blur preview.
 */
export default function GraduatesShowcase({
  showCta = true,
  className = "",
}: GraduatesShowcaseProps) {
  const { graduates } = useSitePhotos();
  return (
    <section
      id="graduates"
      className={`relative scroll-mt-20 py-24 bg-black border-t border-white/5 overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(255,215,0,0.07),_transparent_60%)]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="inline-flex items-center gap-3 text-yellow-400 text-xs sm:text-sm font-semibold tracking-[0.3em] uppercase mb-4">
            <span className="h-px w-8 bg-yellow-400/60" />
            Class of 2026
            <span className="h-px w-8 bg-yellow-400/60" />
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-6xl text-white mb-4">
            Worn on the big day
          </h2>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Real graduates. Real sashes. Every name embroidered and finished
            to stand out in every photo.
          </p>
        </div>

        <div className="columns-2 md:columns-3 lg:columns-4 gap-3 md:gap-5 [column-fill:_balance]">
          {graduates.map((img) => (
            <figure
              key={img.id}
              className="group relative mb-3 md:mb-5 break-inside-avoid overflow-hidden rounded-xl border border-white/10 bg-neutral-900 shadow-lg shadow-black/40"
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                {...blurProps(img)}
                quality={70}
                loading="lazy"
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="w-full h-auto transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />
              <figcaption className="absolute bottom-3 left-3 right-3 md:bottom-4 md:left-4 font-[family-name:var(--font-display)] text-white text-base md:text-xl leading-tight md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 transition-all duration-500">
                {img.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        {showCta ? (
          <div className="mt-12 flex flex-col items-center gap-4">
            <div className="h-1 w-24 rounded-full bg-[linear-gradient(90deg,#006B3F_0%,#FCD116_50%,#CE1126_100%)]" />
            <Link
              href="/sash"
              className="inline-flex items-center justify-center bg-yellow-400 hover:bg-yellow-300 text-black px-10 py-4 rounded-full font-semibold tracking-wide transition-colors"
            >
              Create Sash
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
