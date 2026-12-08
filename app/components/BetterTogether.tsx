import Image from "next/image";
import Link from "next/link";
import { GROUP_IMAGES } from "../lib/graduate-images";

/**
 * Group-photo feature: classmates in matching sashes. Two framed photos
 * (pharmacy trio wide, law group tall) with a short pitch for class orders.
 */
export default function BetterTogether() {
  const [pharmacy, law] = GROUP_IMAGES;
  return (
    <section className="relative py-24 bg-[#0b0806] border-t border-white/5 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_20%_30%,rgba(233,184,36,0.10),transparent_70%)]" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1fr_1.35fr] gap-12 items-center">
        {/* Copy */}
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center gap-3 text-yellow-400 text-xs sm:text-sm font-semibold tracking-[0.3em] uppercase mb-4">
            <span className="h-2 w-10 rounded-sm bg-[linear-gradient(90deg,#0B6B3A_0_33%,#E9B824_33%_66%,#C8102E_66%)]" />
            Better together
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-6xl text-white leading-[1.05]">
            One class.
            <br />
            <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-amber-600">
              One look.
            </span>
          </h2>
          <p className="mt-6 text-neutral-400 text-lg max-w-md mx-auto lg:mx-0 leading-relaxed">
            Pharmacy, Law and every faculty in between — matching sashes for
            your whole class, each one embroidered with its own name.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-b from-yellow-300 to-yellow-500 text-black px-8 py-4 font-semibold tracking-wide hover:from-yellow-200 hover:to-yellow-400 transition-colors"
            >
              Order for your class
            </Link>
            <Link
              href="/sash"
              className="inline-flex items-center justify-center rounded-full border border-yellow-400/40 text-yellow-100 px-8 py-4 font-medium hover:border-yellow-400 hover:bg-yellow-400/5 transition-colors"
            >
              Create Sash
            </Link>
          </div>
        </div>

        {/* Photos */}
        <div className="relative grid grid-cols-[1.25fr_1fr] gap-4 sm:gap-5 items-end">
          <figure className="group relative overflow-hidden rounded-2xl ring-1 ring-yellow-400/30 shadow-2xl shadow-black/60">
            <Image
              src={pharmacy.src}
              alt={pharmacy.alt}
              width={pharmacy.width}
              height={pharmacy.height}
              placeholder="blur"
              blurDataURL={pharmacy.blurDataURL}
              loading="lazy"
              quality={74}
              sizes="(max-width: 1024px) 55vw, 420px"
              className="w-full h-auto transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-10 font-[family-name:var(--font-display)] text-white text-sm sm:text-lg leading-tight">
              <span className="sm:hidden">Pharmacy · 2026</span>
              <span className="hidden sm:inline">{pharmacy.caption}</span>
            </figcaption>
          </figure>
          <figure className="group relative overflow-hidden rounded-t-full rounded-b-2xl p-[3px] bg-gradient-to-b from-yellow-200 via-yellow-500 to-amber-700 shadow-2xl shadow-black/60 lg:-mb-10">
            <div className="relative aspect-[5/6] overflow-hidden rounded-t-full rounded-b-[14px]">
              <Image
                src={law.src}
                alt={law.alt}
                fill
                placeholder="blur"
                blurDataURL={law.blurDataURL}
                loading="lazy"
                quality={72}
                sizes="(max-width: 1024px) 45vw, 340px"
                className="object-cover object-[center_70%] transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-10 font-[family-name:var(--font-display)] text-white text-sm sm:text-lg leading-tight">
                <span className="sm:hidden">Law · 2026</span>
                <span className="hidden sm:inline">{law.caption}</span>
              </figcaption>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
