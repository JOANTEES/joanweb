"use client";

import { useState } from "react";
import { X, ShoppingCart } from "lucide-react";
import ImageGallery from "./ImageGallery";
import VariantSelector from "./VariantSelector";
import { useCart } from "../contexts/CartContext";
import { useProductVariants } from "../hooks/useProductVariants";
import { useBrands } from "../hooks/useBrands";
import { useCategories } from "../hooks/useCategories";
import { useAuth } from "../contexts/AuthContext";
import { useRouter } from "next/navigation";

interface ProductVariant {
  id: string;
  productId: string;
  productName: string;
  // sku: string; // Temporarily disabled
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
  sku?: string;
  costPrice?: number;
  price: number;
  discountPrice?: number;
  discountPercent?: number;
  effectivePrice: number;
  profitMargin?: {
    costPrice: number;
    sellingPrice: number;
    profit: number;
    margin: number;
  };
  brand?: {
    id: string;
    name: string;
  };
  category?: {
    id: string;
    name: string;
  };
  legacyCategory?: string;
  imageUrl?: string;
  images?: string[];
  requiresSpecialDelivery: boolean;
  deliveryEligible: boolean;
  pickupEligible: boolean;
  createdAt: string;
  updatedAt: string;
  variants?: ProductVariant[];
}

interface ProductDetailModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
}: ProductDetailModalProps) {
  const { addToCart } = useCart();
  const { isAuthenticated, setRedirectUrl } = useAuth();
  const router = useRouter();
  const { variants } = useProductVariants(product.id);
  const { brands } = useBrands();
  const { getCategoryPath } = useCategories();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    null
  );
  const [quantity, setQuantity] = useState(1);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const variantRequired = variants.length > 0;
  const isVariantSelected = !!selectedVariant;
  const quantityDisabled = variantRequired && !isVariantSelected;

  // Get brand information
  const brand = brands.find((b) => b.id === product.brand?.id);

  // Get category path
  const categoryPath = product.category?.id
    ? getCategoryPath(product.category.id)
    : product.legacyCategory || "Uncategorized";

  // Get display images
  const displayImages =
    product.images && product.images.length > 0
      ? product.images.filter((img) => img && img.trim() !== "")
      : product.imageUrl
      ? [product.imageUrl]
      : [];

  const mainImage = displayImages[0] || product.imageUrl;

  // Calculate total stock across all variants
  const totalStock = variants.reduce(
    (total, variant) => total + variant.stockQuantity,
    0
  );

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      // Persist pending add-to-cart intent if variant is selected
      try {
        if (selectedVariant) {
          sessionStorage.setItem(
            "cart:intent",
            JSON.stringify({ variantId: selectedVariant.id, quantity })
          );
        }
      } catch {}
      setShowLoginPrompt(true);
      return;
    }
    if (variants.length > 0 && !selectedVariant) {
      // Show error - variant selection required
      return;
    }

    if (variants.length > 0) {
      // Add variant to cart
      addToCart(selectedVariant!.id, quantity);
    } else {
      // Add product directly (no variants)
      // This would need to be implemented in the cart context
      console.log("Adding product without variants - needs implementation");
    }

    onClose();
  };

  const handleVariantSelect = (variant: ProductVariant | null) => {
    setSelectedVariant(variant);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative bg-neutral-950 border border-white/10 w-full max-w-6xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="absolute left-0 top-0 h-1 w-full bg-[linear-gradient(90deg,#006B3F_0%,#FCD116_50%,#CE1126_100%)] z-10" />

        {/* Header */}
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-white/10 flex-shrink-0 pt-5">
          <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-2xl text-white truncate pr-4">
            {product.name}
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-yellow-400 transition-colors p-2 flex-shrink-0 border border-transparent hover:border-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 min-h-0">
          {/* Left Side - Image Gallery */}
          <div className="lg:w-1/2 p-4 lg:p-6 flex-shrink-0 bg-black/40">
            <ImageGallery
              images={displayImages}
              mainImage={mainImage}
              showThumbnails={true}
              maxThumbnails={6}
              className="h-full max-h-96 lg:max-h-none"
            />
          </div>

          {/* Right Side - Product Details */}
          <div className="lg:w-1/2 p-4 lg:p-6 overflow-y-auto flex flex-col min-h-0">
            <div className="space-y-6 flex-1">
              {/* Brand and Category */}
              <div className="space-y-2">
                {brand && (
                  <div className="text-sm text-neutral-500">
                    Brand:{" "}
                    <span className="text-white font-medium">{brand.name}</span>
                  </div>
                )}
                <div className="text-sm text-neutral-500">
                  Category:{" "}
                  <span className="text-white font-medium">{categoryPath}</span>
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <div>
                  <h3 className="text-sm uppercase tracking-widest text-neutral-400 mb-2">
                    Description
                  </h3>
                  <p className="text-neutral-300 leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Pricing */}
              <div className="space-y-2">
                <h3 className="text-sm uppercase tracking-widest text-neutral-400">
                  Pricing
                </h3>
                <div className="flex items-center space-x-4">
                  {product.discountPrice &&
                  product.discountPrice < product.price ? (
                    <>
                      <span className="text-3xl font-bold text-yellow-400">
                        ₵{product.effectivePrice}
                      </span>
                      <span className="text-xl text-neutral-500 line-through">
                        ₵{product.price}
                      </span>
                      <span className="bg-emerald-600 text-white px-2 py-1 text-sm font-medium">
                        Save ₵{product.price - product.effectivePrice}
                      </span>
                    </>
                  ) : (
                    <span className="text-3xl font-bold text-yellow-400">
                      ₵{product.effectivePrice}
                    </span>
                  )}
                </div>
                {product.discountPercent && (
                  <div className="text-emerald-400 text-sm">
                    {product.discountPercent}% off
                  </div>
                )}
              </div>

              {/* Stock Information */}
              <div className="space-y-2">
                <h3 className="text-sm uppercase tracking-widest text-neutral-400">
                  Availability
                </h3>
                {variants.length > 0 ? (
                  <div className="text-neutral-300">
                    {totalStock > 0 ? (
                      <span className="text-emerald-400">
                        {totalStock} items in stock across all variants
                      </span>
                    ) : (
                      <span className="text-red-400">Out of stock</span>
                    )}
                  </div>
                ) : (
                  <div className="text-neutral-300">
                    {totalStock > 0 ? (
                      <span className="text-emerald-400">In stock</span>
                    ) : (
                      <span className="text-red-400">Out of stock</span>
                    )}
                  </div>
                )}
              </div>

              {/* Variant Selection */}
              {variants.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm uppercase tracking-widest text-neutral-400">
                    Select Variant
                  </h3>
                  <VariantSelector
                    productId={product.id}
                    onVariantSelect={handleVariantSelect}
                    selectedVariant={selectedVariant}
                  />
                </div>
              )}

              {/* Quantity Selection */}
              <div className="space-y-2">
                <h3 className="text-sm uppercase tracking-widest text-neutral-400">
                  Quantity
                </h3>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantityDisabled}
                    className={`w-10 h-10 border flex items-center justify-center text-white transition-colors ${
                      quantityDisabled
                        ? "bg-neutral-900 border-white/5 cursor-not-allowed"
                        : "bg-neutral-900 border-white/15 hover:border-yellow-400"
                    }`}
                  >
                    -
                  </button>
                  <span className="text-white font-medium text-lg w-12 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    disabled={quantityDisabled}
                    className={`w-10 h-10 border flex items-center justify-center text-white transition-colors ${
                      quantityDisabled
                        ? "bg-neutral-900 border-white/5 cursor-not-allowed"
                        : "bg-neutral-900 border-white/15 hover:border-yellow-400"
                    }`}
                  >
                    +
                  </button>
                </div>
                {quantityDisabled && (
                  <div className="text-xs text-neutral-500">
                    Select a variant to set quantity.
                  </div>
                )}
              </div>

              {/* Delivery Options */}
              <div className="space-y-2">
                <h3 className="text-sm uppercase tracking-widest text-neutral-400">
                  Delivery Options
                </h3>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        product.deliveryEligible ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    <span className="text-neutral-300">
                      {product.deliveryEligible
                        ? "Available for delivery"
                        : "Not available for delivery"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        product.pickupEligible ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    <span className="text-neutral-300">
                      {product.pickupEligible
                        ? "Available for pickup"
                        : "Not available for pickup"}
                    </span>
                  </div>
                  {product.requiresSpecialDelivery && (
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <span className="text-yellow-400">
                        Requires special delivery
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons - Fixed at bottom */}
            <div className="pt-4 mt-6 border-t border-white/10 flex-shrink-0">
              <button
                onClick={handleAddToCart}
                disabled={variantRequired && !isVariantSelected}
                className="w-full bg-yellow-400 hover:bg-yellow-300 disabled:bg-neutral-700 disabled:text-neutral-400 disabled:cursor-not-allowed text-black font-bold py-3 px-6 uppercase text-sm tracking-wide transition-colors flex items-center justify-center space-x-2"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Add to Cart</span>
              </button>

              {/* Error Messages */}
              {variants.length > 0 && !selectedVariant && (
                <div className="text-red-400 text-sm mt-2 text-center">
                  Please select a variant before adding to cart
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative bg-neutral-950 border border-white/10 w-full max-w-sm overflow-hidden">
            <div className="absolute left-0 top-0 h-1 w-full bg-yellow-400" />
            <div className="px-5 py-5 border-b border-white/10">
              <h3 className="font-[family-name:var(--font-display)] text-white text-xl">
                Sign in required
              </h3>
              <p className="text-neutral-400 text-sm mt-1">
                Please sign in to add items to your cart.
              </p>
            </div>
            <div className="px-5 py-4 flex justify-end gap-3">
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="px-4 py-2 border border-white/15 hover:border-white/30 text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (typeof window !== "undefined") {
                    setRedirectUrl(window.location.pathname, "cart");
                  }
                  router.push("/login");
                }}
                className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-black font-bold transition-colors"
              >
                Sign in
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
