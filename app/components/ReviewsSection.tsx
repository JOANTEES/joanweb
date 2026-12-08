"use client";

// Home-page testimonials + entry point for leaving a review.

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

export type PublicReview = {
  id: number;
  rating: number;
  review_text: string;
  display_name: string;
  is_approved: boolean;
  is_flagged: boolean;
  created_at: string;
};

const API = process.env.NEXT_PUBLIC_API_URL || "/api";

/** GET /reviews — public, returns approved reviews newest first. */
export async function fetchReviews(): Promise<PublicReview[]> {
  const res = await fetch(`${API}/reviews?limit=50`);
  if (!res.ok) throw new Error(`Reviews request failed (${res.status})`);
  const body = (await res.json()) as { success?: boolean; reviews?: PublicReview[] };
  return (body.reviews ?? []).filter((r) => r.is_approved && !r.is_flagged);
}

// Testimonials: only good reviews (4–5 stars) with real words in them
// (skips things like "jm,,"), newest first, a few at most.
const MAX_TESTIMONIALS = 6;
const hasRealText = (t: string) => (t || "").replace(/[^a-z]/gi, "").length >= 5;

function Stars({ value, size = "w-4 h-4" }: { value: number; size?: string }) {
  return (
    <div className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`${size} ${s <= Math.round(value) ? "text-yellow-400 fill-current" : "text-neutral-700"}`}
        />
      ))}
    </div>
  );
}

function initials(name: string) {
  const n = (name || "").trim();
  if (!n || /^guest user$/i.test(n)) return "★";
  return n
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function ReviewCard({ r }: { r: PublicReview }) {
  const name = /^guest user$/i.test(r.display_name || "") ? "Customer" : r.display_name;
  const date = new Date(r.created_at).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  return (
    <figure className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)] text-left rounded-2xl border border-white/10 bg-gradient-to-b from-neutral-900 to-neutral-950 p-6 shadow-xl shadow-black/40">
      <Stars value={r.rating} />
      <blockquote className="mt-4 font-[family-name:var(--font-display)] text-xl leading-snug text-white line-clamp-4">
        “{r.review_text.trim()}”
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-yellow-300 to-amber-600 text-sm font-bold text-black">
          {initials(r.display_name)}
        </span>
        <span>
          <span className="block text-sm font-semibold text-neutral-200">{name}</span>
          <span className="block text-xs text-neutral-500">{date}</span>
        </span>
      </figcaption>
    </figure>
  );
}

type ReviewsSectionProps = {
  /** Bump this number to refetch (e.g. after a review is submitted). */
  refreshKey?: number;
  onWriteReview?: () => void;
};

export default function ReviewsSection({ refreshKey = 0, onWriteReview }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<PublicReview[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchReviews()
      .then((r) => {
        if (active) {
          setReviews(r);
          setFailed(false);
        }
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const loaded = !failed && reviews !== null;

  const testimonials = (reviews ?? [])
    .filter((r) => r.rating >= 4 && hasRealText(r.review_text))
    .slice(0, MAX_TESTIMONIALS);

  return (
    <section className="relative py-24 bg-neutral-950 border-t border-white/5 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(233,184,36,0.08),_transparent_60%)]" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="inline-flex items-center gap-3 text-yellow-400 text-xs sm:text-sm font-semibold tracking-[0.3em] uppercase mb-4">
          <span className="h-px w-8 bg-yellow-400/60" />
          Reviews
          <span className="h-px w-8 bg-yellow-400/60" />
        </p>
        <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-6xl text-white mb-5">
          What our customers say
        </h2>
        <p className="text-neutral-400 text-lg max-w-xl mx-auto">
          Real words from graduates and families who wore our sashes on their big day.
        </p>
      </div>

      {loaded && testimonials.length > 0 ? (
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 flex flex-wrap justify-center gap-5">
          {testimonials.map((r) => (
            <ReviewCard key={r.id} r={r} />
          ))}
        </div>
      ) : loaded ? (
        <p className="relative mt-10 text-center text-neutral-500">
          Be the first to share your experience.
        </p>
      ) : null}

      {onWriteReview && (
        <div className="relative mt-12 text-center">
          <button
            type="button"
            onClick={onWriteReview}
            className="inline-flex items-center justify-center rounded-full border border-yellow-400/40 px-8 py-3.5 font-medium text-yellow-100 hover:border-yellow-400 hover:bg-yellow-400/5 transition-colors"
          >
            Write a review
          </button>
        </div>
      )}
    </section>
  );
}
