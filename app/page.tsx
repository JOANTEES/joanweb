"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import ReviewModal from "./components/ReviewModal";
import ReviewsSection from "./components/ReviewsSection";
import { Spotlight } from "./components/ui/spotlight-new";
import { HoverEffect } from "./components/ui/hover-effect";
import GraduatesShowcase from "./components/GraduatesShowcase";
import BetterTogether from "./components/BetterTogether";
import HomeHero from "./components/HomeHero";
import { SASH_IMAGES } from "./lib/sash-images";
import { api } from "./utils/api";
import { useAuth } from "./contexts/AuthContext";
import SiteFooter from "./components/SiteFooter";

const gallery = SASH_IMAGES.map((img) => ({
  src: img.src,
  alt: img.alt,
  caption: img.caption,
}));

const reasons = [
  {
    title: "Fast Delivery",
    description:
      "Orders arrive in 24–48 hours — anytime, anywhere you need them.",
    link: "/sash",
  },
  {
    title: "Premium Quality",
    description:
      "Every Sash is chosen for craft, comfort, and lasting style.",
    link: "/sash",
  },
  {
    title: "Easy Tracking",
    description:
      "Follow your order from checkout to doorstep in one simple place.",
    link: "/orders",
  },
];

export default function Home() {
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewsVersion, setReviewsVersion] = useState(0);
  const { isAuthenticated } = useAuth();

  const handleReviewSubmit = async (
    rating: number,
    comment: string,
    name: string
  ): Promise<void> => {
    try {
      const reviewData: {
        rating: number;
        review_text: string;
        guest_name?: string;
      } = {
        rating,
        review_text: comment,
      };

      if (!isAuthenticated) {
        reviewData.guest_name = name || "Guest User";
      }

      const result = await api.post("/reviews", reviewData);

      if (result.success) {
        // Refresh testimonials (shows up here once it's approved).
        setReviewsVersion((v) => v + 1);
        return;
      } else {
        throw new Error(result.message || "Failed to submit review");
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Failed to submit review. Please try again.");
    }
  };

  return (
    <>
      <HomeHero />

      {/* Real graduates wearing our sashes */}
      <GraduatesShowcase />

      {/* Group photos: whole classes in matching sashes */}
      <BetterTogether />

      {/* Gallery — new Sash photos */}
      <section className="relative py-24 bg-black border-t border-white/5 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,215,0,0.06),_transparent_55%)]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl text-white mb-3">
              The Sash collection
            </h2>
            <p className="text-neutral-400 text-lg max-w-xl mx-auto">
              Real designs. Real moments. Made for every celebration.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {gallery.map((item) => (
              <Link
                key={item.src}
                href="/sash"
                className="group relative aspect-[3/4] overflow-hidden bg-neutral-900"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  quality={70}
                  loading="lazy"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80" />
                <p className="absolute bottom-4 left-4 right-4 font-[family-name:var(--font-display)] text-white text-xl tracking-wide">
                  {item.caption}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/sash"
              className="inline-flex items-center justify-center bg-yellow-400 hover:bg-yellow-300 text-black px-8 py-3.5 rounded-full font-semibold transition-colors"
            >
              Explore Sash
            </Link>
          </div>
        </div>
      </section>

      {/* Why JoanTee */}
      <section className="py-20 bg-neutral-950 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-4">
            <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl text-white mb-3">
              Why Sashup with JoanTee
            </h2>
            <p className="text-neutral-400 text-lg max-w-xl mx-auto">
              Simple service. Thoughtful Sash pieces. Delivered with care.
            </p>
          </div>
          <HoverEffect items={reasons} className="max-w-5xl mx-auto" />
        </div>
      </section>

      {/* Testimonials + leave a review */}
      <ReviewsSection
        refreshKey={reviewsVersion}
        onWriteReview={() => setIsReviewModalOpen(true)}
      />

      {/* CTA */}
      <section className="relative py-28 bg-black text-white border-t border-white/5 overflow-hidden">
        <Spotlight
          gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(45, 100%, 70%, .08) 0, hsla(45, 100%, 55%, .02) 50%, hsla(45, 100%, 45%, 0) 80%)"
          duration={9}
        />
        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl mb-5">
            Ready when you are
          </h2>
          <p className="text-lg text-neutral-400 mb-10 max-w-lg mx-auto">
            Sash for the moments that matter.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {/* SHOP_DISABLED: Temporarily hide Start Shopping CTA
            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-yellow-400 hover:bg-yellow-300 text-black px-8 py-3.5 rounded-full font-semibold transition-colors"
            >
              Start Shopping
            </Link>
            */}
            <Link
              href="/sash"
              className="inline-flex items-center justify-center bg-yellow-400 hover:bg-yellow-300 text-black px-8 py-3.5 rounded-full font-semibold transition-colors"
            >
              Explore Sash
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setIsReviewModalOpen(true)}
            className="mt-10 text-sm text-neutral-500 hover:text-yellow-400 transition-colors underline-offset-4 hover:underline"
          >
            Share your experience
          </button>
        </div>
      </section>

      {/* Footer */}
      <SiteFooter />

      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmit={handleReviewSubmit}
        askName={!isAuthenticated}
      />
    </>
  );
}
