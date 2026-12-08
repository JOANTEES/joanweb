"use client";

import { useMemo, useState, useDeferredValue } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import Navigation from "../components/Navigation";
import { useProducts } from "../hooks/useProducts";
import AddToCartModal from "../components/AddToCartModal";
import SashProductTile from "../components/SashProductTile";
import SashImageCarousel from "../components/SashImageCarousel";
import FilterSidebar from "../components/FilterSidebar";
import { Spotlight } from "../components/ui/spotlight-new";
import { SASH_IMAGES } from "../lib/sash-images";
import { GRADUATE_IMAGES } from "../lib/graduate-images";

const LOOKBOOK = [
  ...GRADUATE_IMAGES.map((g) => ({ src: g.src, alt: g.alt, caption: g.caption, blur: g.blurDataURL as string | undefined })),
  ...SASH_IMAGES.map((s) => ({ src: s.src, alt: s.alt, caption: s.caption, blur: undefined as string | undefined })),
];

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

const MARQUEE =
  "DESIGN YOUR SASH · PERSONALIZE IT · GOLD THREAD · GRADUATION READY · SASHUP WITH JOANTEE · ";

export default function Sash() {
  const { products, loading, error, refetch } = useProducts();
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearch = useDeferredValue(searchTerm);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  type ProductForModal = {
    id: string;
    name: string;
    description?: string;
    price: number;
    effectivePrice: number;
    discountPrice?: number;
    discountPercent?: number;
    hasDiscount: boolean;
    discountAmount?: number;
    category?: { id: string; name: string };
    legacyCategory?: string;
    imageUrl?: string;
    deliveryEligible: boolean;
    pickupEligible: boolean;
    variants?: Array<{
      id: string;
      size: string;
      color: string;
      stockQuantity: number;
      imageUrl?: string;
    }>;
  };

  const [selectedProduct, setSelectedProduct] =
    useState<ProductForModal | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddToCartClick = (
    product: Product & { variants?: ProductVariant[] }
  ) => {
    setSelectedProduct({
      ...product,
      hasDiscount: Boolean(
        (product.discountPrice && product.discountPrice < product.price) ||
          (product.discountPercent && product.discountPercent > 0)
      ),
      discountAmount: product.discountPrice
        ? product.price - product.discountPrice
        : product.discountPercent
          ? product.price * (product.discountPercent / 100)
          : undefined,
    });
    setIsModalOpen(true);
  };

  const filteredProducts = useMemo(() => {
    const q = deferredSearch.toLowerCase();
    return products.filter((product) => {
      const matchesBrand =
        selectedBrands.length === 0 ||
        (product.brand?.id && selectedBrands.includes(product.brand.id));
      const matchesCategory =
        selectedCategories.length === 0 ||
        (product.category?.id &&
          selectedCategories.includes(product.category.id));
      const matchesSearch =
        q === "" ||
        product.name.toLowerCase().includes(q) ||
        product.description?.toLowerCase().includes(q) ||
        product.brand?.name.toLowerCase().includes(q) ||
        product.category?.name?.toLowerCase().includes(q);
      return matchesBrand && matchesCategory && matchesSearch;
    });
  }, [products, selectedBrands, selectedCategories, deferredSearch]);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[78vh] flex items-end overflow-hidden bg-black">
        <SashImageCarousel
          overlayClassName="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/35"
        />
        <Spotlight />
        <Navigation transparent />

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 pb-16 pt-32">
          <div className="max-w-7xl mx-auto">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-[family-name:var(--font-script)] text-yellow-400 text-5xl sm:text-6xl md:text-7xl mb-4"
            >
              Sashup with JoanTee
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="font-sans text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-white max-w-4xl leading-[0.95]"
            >
              Own the{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-600">
                moment
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="mt-5 max-w-xl text-neutral-300 text-lg"
            >
              Bold custom sashes. Gold details. Built for graduations and every
              celebration that deserves a statement.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <a
                href="#sash-grid"
                className="bg-yellow-400 hover:bg-yellow-300 text-black px-8 py-3.5 font-bold tracking-wide uppercase text-sm transition-colors"
              >
                Shop the drop
              </a>
              <Link
                href="/"
                className="border border-white/25 hover:border-yellow-400/70 text-white px-8 py-3.5 font-semibold tracking-wide uppercase text-sm transition-colors"
              >
                Back home
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Ghana-inspired energy stripe */}
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[linear-gradient(90deg,#006B3F_0%,#FCD116_50%,#CE1126_100%)] z-20" />
      </section>

      {/* Wild marquee */}
      <div className="overflow-hidden bg-yellow-400 text-black py-3 border-y border-black/10">
        <div className="flex whitespace-nowrap animate-[sash-marquee_22s_linear_infinite] font-black uppercase tracking-[0.25em] text-sm sm:text-base">
          <span className="px-4">{MARQUEE.repeat(4)}</span>
          <span className="px-4" aria-hidden>
            {MARQUEE.repeat(4)}
          </span>
        </div>
      </div>

      {/* Lookbook strip */}
      <section className="bg-black py-10 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6 gap-4">
            <h2 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl text-white">
              Real graduates. Real heat.
            </h2>
            <p className="text-neutral-500 text-sm hidden sm:block">
              Scroll the energy
            </p>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {LOOKBOOK.map((img) => (
              <div
                key={img.src}
                className="relative shrink-0 w-40 sm:w-52 aspect-[3/4] snap-start overflow-hidden border border-white/10 rounded-lg"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="208px"
                  quality={60}
                  loading="lazy"
                  placeholder={img.blur ? "blur" : "empty"}
                  blurDataURL={img.blur}
                  className="object-cover hover:scale-105 transition-transform duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <p className="absolute bottom-2 left-2 right-2 text-sm text-white font-[family-name:var(--font-display)]">
                  {img.caption}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="sticky top-0 z-40 bg-black/90 backdrop-blur-md border-b border-white/10 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row gap-3 sm:items-center">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search sashes…"
            className="flex-1 bg-neutral-900 border border-white/15 px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-yellow-400"
          />
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="px-5 py-3 border border-white/20 hover:border-yellow-400 text-white text-sm font-semibold uppercase tracking-wide transition-colors"
          >
            Filters
            {selectedBrands.length + selectedCategories.length > 0
              ? ` (${selectedBrands.length + selectedCategories.length})`
              : ""}
          </button>
        </div>
      </section>

      {/* Grid */}
      <section id="sash-grid" className="relative py-14 bg-black overflow-hidden">
        <p
          aria-hidden
          className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 font-black uppercase text-[18vw] leading-none text-white/[0.03] select-none whitespace-nowrap"
        >
          SASH
        </p>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {showFilters && (
              <div className="lg:w-72 shrink-0">
                <FilterSidebar
                  selectedBrands={selectedBrands}
                  selectedCategories={selectedCategories}
                  onBrandChange={setSelectedBrands}
                  onCategoryChange={setSelectedCategories}
                  onClearFilters={() => {
                    setSelectedBrands([]);
                    setSelectedCategories([]);
                    setSearchTerm("");
                  }}
                />
              </div>
            )}

            <div className="flex-1">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="aspect-[3/4] bg-neutral-900 animate-pulse border border-white/5"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-20">
                  <p className="text-red-400 mb-4">{error}</p>
                  <button
                    type="button"
                    onClick={refetch}
                    className="bg-yellow-400 text-black px-6 py-3 font-bold"
                  >
                    Try again
                  </button>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-neutral-400 mb-4">No sashes match that.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBrands([]);
                      setSelectedCategories([]);
                      setSearchTerm("");
                    }}
                    className="bg-yellow-400 text-black px-6 py-3 font-bold"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-6 flex items-baseline justify-between gap-4">
                    <h2 className="font-[family-name:var(--font-display)] text-3xl text-white">
                      The collection
                    </h2>
                    <p className="text-neutral-500 text-sm">
                      {filteredProducts.length} / {products.length}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredProducts.map((product, index) => (
                      <SashProductTile
                        key={product.id}
                        product={product}
                        index={index}
                        onAddToCartClick={handleAddToCartClick}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative py-20 bg-[radial-gradient(ellipse_at_center,_rgba(255,215,0,0.12),_transparent_60%)] bg-neutral-950 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-[family-name:var(--font-script)] text-5xl sm:text-6xl text-yellow-400 mb-4">
            Your story. Your sash.
          </h2>
          <p className="text-neutral-400 mb-8 text-lg">
            Pick a design, personalize it, and wear the win.
          </p>
          <a
            href="#sash-grid"
            className="inline-flex bg-yellow-400 hover:bg-yellow-300 text-black px-8 py-3.5 font-bold uppercase tracking-wide text-sm transition-colors"
          >
            Create my sash
          </a>
        </div>
      </section>

      <footer className="bg-black text-white py-14 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Image src="/logo.png" alt="" width={32} height={32} />
                <span className="font-[family-name:var(--font-display)] text-xl">
                  Sashup with JoanTee
                </span>
              </div>
              <p className="text-neutral-500 text-sm">
                Premium custom Sash. Fast delivery. Unforgettable moments.
              </p>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-widest text-neutral-400 mb-3">
                Collections
              </h3>
              <Link
                href="/sash"
                className="text-neutral-500 hover:text-yellow-400 text-sm"
              >
                Sash
              </Link>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-widest text-neutral-400 mb-3">
                Support
              </h3>
              <Link
                href="/contact"
                className="text-neutral-500 hover:text-yellow-400 text-sm"
              >
                Contact
              </Link>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-widest text-neutral-400 mb-3">
                Connect
              </h3>
              <div className="flex flex-wrap gap-3 text-sm">
                <a
                  href="https://www.instagram.com/sashup_with_joantee/"
                  className="text-neutral-500 hover:text-yellow-400"
                >
                  Instagram
                </a>
                <a
                  href="https://vm.tiktok.com/ZMAhGntUb/0"
                  className="text-neutral-500 hover:text-yellow-400"
                >
                  TikTok
                </a>
                <a
                  href="https://snapchat.com/t/B1sJXJdX"
                  className="text-neutral-500 hover:text-yellow-400"
                >
                  Snapchat
                </a>
                <a
                  href="https://chat.whatsapp.com/FC3C47wb7wk6Op4XeNkECc?mode=wwc"
                  className="text-neutral-500 hover:text-yellow-400"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row justify-between gap-3 text-sm text-neutral-600">
            <div className="flex gap-4">
              <Link href="/privacy-policy" className="hover:text-yellow-400">
                Privacy
              </Link>
              <Link href="/terms-of-service" className="hover:text-yellow-400">
                Terms
              </Link>
            </div>
            <p>&copy; {new Date().getFullYear()} Sashup with JoanTee</p>
          </div>
        </div>
      </footer>

      {selectedProduct && (
        <AddToCartModal
          product={{
            id: String(selectedProduct.id),
            name: selectedProduct.name,
            description: selectedProduct.description,
            price: selectedProduct.price,
            effectivePrice: selectedProduct.effectivePrice,
            discountPrice: selectedProduct.discountPrice,
            discountPercent: selectedProduct.discountPercent,
            hasDiscount: selectedProduct.hasDiscount,
            discountAmount: selectedProduct.discountAmount,
            category: selectedProduct.category,
            legacyCategory: selectedProduct.legacyCategory,
            imageUrl: selectedProduct.imageUrl,
            deliveryEligible: selectedProduct.deliveryEligible,
            pickupEligible: selectedProduct.pickupEligible,
            variants: selectedProduct.variants?.map((variant) => ({
              id: variant.id,
              productId: selectedProduct.id,
              productName: selectedProduct.name,
              sku: variant.id,
              size: variant.size,
              color: variant.color,
              stockQuantity: variant.stockQuantity,
              imageUrl: variant.imageUrl,
              isActive: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            })),
          }}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedProduct(null);
          }}
        />
      )}
    </>
  );
}
