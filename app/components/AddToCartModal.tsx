"use client";

import { useState } from "react";
import { X, Plus, Minus } from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { useRouter } from "next/navigation";
import VariantSelector from "./VariantSelector";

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
  price: number;
  effectivePrice: number;
  discountPrice?: number;
  discountPercent?: number;
  hasDiscount: boolean;
  discountAmount?: number;
  category?: {
    id: string;
    name: string;
  };
  legacyCategory?: string;
  imageUrl?: string;
  images?: string[]; // NEW: Array of all product and variant images
  deliveryEligible: boolean;
  pickupEligible: boolean;
  variants?: ProductVariant[];
}

interface AddToCartModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export default function AddToCartModal({
  product,
  isOpen,
  onClose,
}: AddToCartModalProps) {
  const { addToCart } = useCart();
  const { isAuthenticated, setRedirectUrl } = useAuth();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    null
  );
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const isVariantSelected = !!selectedVariant;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      // Persist pending add-to-cart intent if variant is selected
      try {
        if (selectedVariant) {
          sessionStorage.setItem(
            "cart:intent",
            JSON.stringify({
              variantId: selectedVariant.id,
              quantity: quantity,
            })
          );
        }
      } catch {}
      setShowLoginPrompt(true);
      return;
    }
    if (!selectedVariant) {
      return; // Don't add if no variant selected
    }

    // Close modal immediately - no delays
    onClose();

    // Reset form immediately
    setQuantity(1);
    setSelectedVariant(null);

    // Add to cart in background - don't wait for it
    addToCart(selectedVariant.id, quantity).catch((error) => {
      console.error("Error adding to cart:", error);
      // Could show a toast notification here if needed
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-neutral-950 border border-white/10 shadow-2xl">
        <div className="absolute left-0 top-0 h-1 w-full bg-[linear-gradient(90deg,#006B3F_0%,#FCD116_50%,#CE1126_100%)]" />

        {/* Header */}
        <div className="flex justify-between items-center mb-6 px-6 pt-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-white">
            Add to Cart
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-yellow-400 transition-colors p-1 border border-transparent hover:border-white/10"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 pb-6">
        {/* Product Info */}
        <div className="mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-16 h-16 bg-neutral-900 border border-white/10 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
              {(() => {
                // Get display image - prioritize selected variant image, then product images
                const displayImage =
                  selectedVariant?.imageUrl ||
                  (product.images && product.images.length > 0
                    ? product.images[0]
                    : null) ||
                  product.imageUrl;

                return displayImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={displayImage}
                      alt={product.name}
                      className="w-full h-full object-cover transition-all duration-300"
                      onError={(e) => {
                        // Fallback for broken images
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder-image.svg";
                      }}
                    />
                    {/* Show image count if multiple images available */}
                    {product.images && product.images.length > 1 && (
                      <div className="absolute bottom-0 right-0 bg-black/70 text-white text-xs px-1.5 py-0.5">
                        {product.images.length}
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-neutral-500 text-xs font-medium">IMG</span>
                );
              })()}
            </div>
            <div className="flex-1">
              <h3 className="text-white font-medium">{product.name}</h3>
              <div className="flex items-center space-x-2">
                {product.hasDiscount ? (
                  <>
                    <p className="text-yellow-400 font-semibold">
                      ₵{product.effectivePrice}
                    </p>
                    <p className="text-neutral-500 text-sm line-through">
                      ₵{product.price}
                    </p>
                    <span className="text-emerald-400 text-xs">
                      Save ₵{product.discountAmount}
                    </span>
                  </>
                ) : (
                  <p className="text-yellow-400 font-semibold">
                    ₵{product.effectivePrice}
                  </p>
                )}
              </div>
              <p className="text-neutral-500 text-sm">
                {product.category?.name ||
                  product.legacyCategory ||
                  "Uncategorized"}
              </p>
            </div>
          </div>
        </div>

        {/* Variant Selection */}
        <div className="mb-6">
          <VariantSelector
            productId={product.id}
            onVariantSelect={setSelectedVariant}
            selectedVariant={selectedVariant}
          />
        </div>

        {/* Quantity Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-neutral-300 mb-3 tracking-wide uppercase text-xs">
            Quantity
          </label>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={!isVariantSelected}
              className={`p-2 border transition-colors ${
                !isVariantSelected
                  ? "bg-neutral-900 border-white/5 cursor-not-allowed"
                  : "bg-neutral-900 border-white/15 hover:border-yellow-400"
              }`}
            >
              <Minus className="w-4 h-4 text-white" />
            </button>
            <span className="text-white font-medium min-w-[2rem] text-center">
              {quantity}
            </span>
            <button
              onClick={() => {
                if (!selectedVariant) return;
                setQuantity((q) =>
                  Math.min(selectedVariant.stockQuantity, q + 1)
                );
              }}
              disabled={!isVariantSelected}
              className={`p-2 border transition-colors ${
                !isVariantSelected
                  ? "bg-neutral-900 border-white/5 cursor-not-allowed"
                  : "bg-neutral-900 border-white/15 hover:border-yellow-400"
              }`}
            >
              <Plus className="w-4 h-4 text-white" />
            </button>
            <span className="text-neutral-500 text-sm ml-2">
              {selectedVariant
                ? `${selectedVariant.stockQuantity} available`
                : "Select variant first"}
            </span>
          </div>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={!selectedVariant || selectedVariant.stockQuantity === 0}
          className="w-full bg-yellow-400 hover:bg-yellow-300 disabled:bg-neutral-700 disabled:text-neutral-400 disabled:cursor-not-allowed text-black py-4 font-bold tracking-wide uppercase text-sm transition-colors duration-200"
        >
          {!selectedVariant
            ? "Select Size & Color"
            : selectedVariant.stockQuantity === 0
            ? "Out of Stock"
            : "Add to Cart"}
        </button>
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
