"use client";

import { useEffect, useRef, useState } from "react";
import { useProductVariants } from "../hooks/useProductVariants";

interface ProductVariant {
  id: string;
  productId: string;
  productName: string;
  size: string;
  color: string;
  stockQuantity: number;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  discountPrice?: number;
  discountPercent?: number;
  effectivePrice: number;
  brand?: { id: string; name: string };
  category?: { id: string; name: string };
  legacyCategory?: string;
  imageUrl?: string;
  images?: string[];
  deliveryEligible: boolean;
  pickupEligible: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SashProductTileProps {
  product: Product;
  index: number;
  onAddToCartClick: (
    product: Product & { variants?: ProductVariant[] }
  ) => void;
}

export default function SashProductTile({
  product,
  index,
  onAddToCartClick,
}: SashProductTileProps) {
  const [shouldLoadVariants, setShouldLoadVariants] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || shouldLoadVariants) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadVariants(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadVariants(true);
          observer.disconnect();
        }
      },
      { rootMargin: "180px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoadVariants]);

  const { variants, loading } = useProductVariants(product.id, {
    enabled: shouldLoadVariants,
  });

  const displayImages =
    product.images?.filter((img) => img?.trim()) ??
    (product.imageUrl ? [product.imageUrl] : []);
  const mainImage = displayImages[0];
  const totalStock = variants.reduce((sum, v) => sum + v.stockQuantity, 0);

  return (
    <article
      ref={ref}
      className="group relative flex flex-col overflow-hidden bg-neutral-950 border border-white/10 hover:border-yellow-400/60 transition-colors duration-300"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-900">
        {mainImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-neutral-600">
            Sash
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />
        <div className="absolute left-0 top-0 h-1 w-full bg-[linear-gradient(90deg,#006B3F_0%,#FCD116_50%,#CE1126_100%)]" />
        <div className="absolute bottom-3 left-3 right-3">
          <p className="font-[family-name:var(--font-display)] text-xl text-white leading-tight">
            {product.name}
          </p>
          <p className="mt-1 text-yellow-400 text-lg font-semibold tracking-wide">
            ₵{product.effectivePrice}
            {product.discountPrice && product.discountPrice < product.price ? (
              <span className="ml-2 text-sm text-neutral-400 line-through font-normal">
                ₵{product.price}
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 p-4 border-t border-white/5">
        <span className="text-xs uppercase tracking-[0.2em] text-neutral-500">
          {loading
            ? "Loading…"
            : variants.length
              ? `${totalStock} ready`
              : "Custom"}
        </span>
        <button
          type="button"
          disabled={loading || (variants.length > 0 && totalStock === 0)}
          onClick={() => onAddToCartClick({ ...product, variants })}
          className="bg-yellow-400 hover:bg-yellow-300 disabled:bg-neutral-700 disabled:text-neutral-400 text-black px-4 py-2 text-sm font-bold tracking-wide transition-colors"
        >
          {loading
            ? "…"
            : variants.length > 0 && totalStock === 0
              ? "Sold out"
              : "Get this Sash"}
        </button>
      </div>
    </article>
  );
}
