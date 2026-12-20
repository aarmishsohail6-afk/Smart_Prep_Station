"use client";

import ProductStars from "@/components/shop/ProductStars";
import { useState, useEffect, useCallback } from "react";
import { useUIStore } from "@/store/ui";
import { useCartStore } from "@/store/cart";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShoppingCart,
  Star,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Minus,
} from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";

interface VariantOption {
  id: string;
  value: string;
  priceModifier?: number;
}

interface VariantGroup {
  id: string;
  name: string;
  type: string;
  options: VariantOption[];
}

interface ProductMedia {
  id: string;
  url: string;
  alt?: string;
  type: string;
}

interface ProductVariant {
  id: string;
  sku: string;
  price?: number;
  stock: number;
  image?: string;
  options: { id: string; value: string }[];
}

interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  regularPrice: number;
  salePrice?: number;
  media: ProductMedia[];
  variantGroups: VariantGroup[];
  variants: ProductVariant[];
  _count: { reviews: number };
}

export default function QuickViewModal() {
  const { quickViewSlug, closeQuickView } = useUIStore();
  const { addItem } = useCartStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    },
    [closeQuickView]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!quickViewSlug) {
      setProduct(null);
      setCurrentImageIndex(0);
      setSelectedOptions({});
      setQuantity(1);
      setAddedToCart(false);
      return;
    }
    fetchProduct(quickViewSlug);
  }, [quickViewSlug]);

  useEffect(() => {
    if (quickViewSlug) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [quickViewSlug]);

  async function fetchProduct(slug: string) {
    setIsLoading(true);
    const res = await fetch(`/api/products/${slug}`);
    const data = await res.json();
    if (data.success) {
      const p: Product = data.data;
      setProduct(p);

      const defaults: Record<string, string> = {};
      p.variantGroups?.forEach((group) => {
        if (group.options.length > 0) {
          defaults[group.id] = group.options[0].id;
        }
      });
      setSelectedOptions(defaults);
    }
    setIsLoading(false);
  }

  function getMatchingVariant(): ProductVariant | null {
    if (!product || product.variants.length === 0) return null;
    if (product.variantGroups.length === 0) return product.variants[0] || null;
    
    return product.variants.find((v) =>
      v.options.length === Object.values(selectedOptions).filter(Boolean).length &&
      v.options.every((opt) => Object.values(selectedOptions).includes(opt.id))
    ) || null;
  }

  function getPrice(): number {
    const variant = getMatchingVariant();
    if (variant?.price) return variant.price;
    return product?.salePrice ?? product?.regularPrice ?? 0;
  }

  function getStock(): number {
    const variant = getMatchingVariant();
    if (variant) return variant.stock;
    return product?.variants.reduce((sum, v) => sum + v.stock, 0) ?? 0;
  }

  /**
   * Resolve the human-readable variant label from the current selectedOptions map.
   */
  function buildVariantLabel(): string | undefined {
    if (!product || product.variantGroups.length === 0) return undefined;
    const label = product.variantGroups
      .map((group) => {
        const optionId = selectedOptions[group.id];
        return group.options.find((o) => o.id === optionId)?.value ?? "";
      })
      .filter(Boolean)
      .join(" / ");
    return label || undefined;
  }

  function handleAddToCart() {
    if (!product) return;
    addItem({
      id: `${product.id}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      unitPrice: getPrice(),
      quantity,
      image: product.media[0]?.url ?? "",
      variant: buildVariantLabel(),
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }

  const discount = product?.salePrice
    ? calculateDiscount(product.regularPrice, product.salePrice)
    : 0;

  const stock = getStock();
  const isOutOfStock = stock === 0;
  const images = product?.media.filter((m) => m.type === "IMAGE") ?? [];

  return (
    <AnimatePresence>
      {quickViewSlug && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#f3ede3]/80 backdrop-blur-sm z-50"
            onClick={closeQuickView}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.13)] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden pointer-events-auto"
            >
              {/* Close button */}
              <button
                onClick={closeQuickView}
                className="absolute top-4 right-4 z-10 w-9 h-9 bg-[#ebe3d6] hover:bg-[#ebe3d6] rounded-full flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {isLoading ? (
                <div className="flex items-center justify-center h-96">
                  <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
                </div>
              ) : product ? (
                <div className="grid grid-cols-1 md:grid-cols-2 h-full max-h-[90vh] overflow-y-auto">
                  {/* Image section */}
                  <div className="relative bg-[#ebe3d6] aspect-square md:aspect-auto">
                    {images.length > 0 ? (
                      <>
                        <img
                          src={images[currentImageIndex]?.url}
                          alt={images[currentImageIndex]?.alt || product.name}
                          className="w-full h-full object-cover"
                        />
                        {discount > 0 && (
                          <div className="absolute top-4 left-4 bg-[#2a2521] text-[#fbf8f1] text-xs font-bold px-2.5 py-1 rounded-full">
                            -{discount}%
                          </div>
                        )}
                        {images.length > 1 && (
                          <>
                            <button
                              onClick={() =>
                                setCurrentImageIndex((i) =>
                                  i === 0 ? images.length - 1 : i - 1
                                )
                              }
                              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#f3ede3]/60 rounded-full flex items-center justify-center text-[#2a2521] hover:bg-[#f3ede3]/80 transition-colors"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                setCurrentImageIndex((i) =>
                                  i === images.length - 1 ? 0 : i + 1
                                )
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#f3ede3]/60 rounded-full flex items-center justify-center text-[#2a2521] hover:bg-[#f3ede3]/80 transition-colors"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>

                            {/* Thumbnail dots */}
                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                              {images.map((_, i) => (
                                <button
                                  key={i}
                                  onClick={() => setCurrentImageIndex(i)}
                                  className={`transition-all duration-200 rounded-full ${
                                    i === currentImageIndex
                                      ? "w-5 h-2 bg-[#2a2521]"
                                      : "w-2 h-2 bg-[#fbf8f1]/50"
                                  }`}
                                />
                              ))}
                            </div>
                          </>
                        )}
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center min-h-64">
                        <ShoppingCart className="w-16 h-16 text-[#7b7166]" />
                      </div>
                    )}
                  </div>

                  {/* Info section */}
                  <div className="p-6 flex flex-col gap-4 overflow-y-auto">
                    {/* Name & rating */}
                    <div>
                      <h2 className="text-xl font-bold text-[#2a2521] leading-tight mb-2">
                        {product.name}
                      </h2>
                      <ProductStars id={product.id} size={14} />
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-[#2a2521]">
                        {formatPrice(getPrice())}
                      </span>
                      {product.salePrice && (
                        <span className="text-[#7b7166] text-base line-through">
                          {formatPrice(product.regularPrice)}
                        </span>
                      )}
                      {discount > 0 && (
                        <span className="bg-[#2a2521]/10 text-[#9c4a2f] text-xs font-bold px-2 py-0.5 rounded-full">
                          {discount}% OFF
                        </span>
                      )}
                    </div>

                    {/* Short description */}
                    {product.shortDescription && (
                      <p className="text-[#2a2521] text-sm leading-relaxed">
                        {product.shortDescription}
                      </p>
                    )}

                    {/* Variant selectors */}
                    {product.variantGroups.map((group) => (
                      <div key={group.id}>
                        <p className="text-sm font-medium text-[#2a2521] mb-2">
                          {group.name}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {group.options.map((opt) => (
                            <button
                              key={opt.id}
                              onClick={() =>
                                setSelectedOptions((prev) => ({
                                  ...prev,
                                  [group.id]: opt.id,
                                }))
                              }
                              className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${
                                selectedOptions[group.id] === opt.id
                                  ? "border-[#9c4a2f] bg-[#2a2521]/10 text-[#9c4a2f]"
                                  : "border-[rgba(42,37,33,0.13)] text-[#2a2521] hover:border-[#9c4a2f]/50 hover:text-[#2a2521]"
                              }`}
                            >
                              {opt.value}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}

                    {/* Quantity selector */}
                    <div>
                      <p className="text-sm font-medium text-[#2a2521] mb-2">
                        Quantity
                      </p>
                      <div className="flex items-center gap-0 bg-[#ebe3d6] rounded-xl overflow-hidden w-fit border border-[rgba(42,37,33,0.13)]">
                        <button
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="w-10 h-10 flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-10 text-center text-[#2a2521] font-medium text-sm">
                          {quantity}
                        </span>
                        <button
                          onClick={() => setQuantity((q) => Math.min(q + 1, stock || 99))}
                          disabled={isOutOfStock}
                          className="w-10 h-10 flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors disabled:opacity-40"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Stock badge */}
                    {stock > 0 && stock <= 10 && (
                      <p className="text-[#2a2521] text-xs font-medium">
                        Only {stock} left in stock!
                      </p>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-3 mt-auto pt-2">
                      <button
                        onClick={handleAddToCart}
                        disabled={isOutOfStock}
                        className={`flex-1 flex items-center justify-center gap-2 font-bold py-3 rounded-full text-sm transition-all duration-200 ${
                          addedToCart
                            ? "bg-[#2a2521] text-[#fbf8f1] scale-95"
                            : isOutOfStock
                            ? "bg-[#ebe3d6] text-[#7b7166] cursor-not-allowed"
                            : "bg-[#2a2521] hover:bg-[#9c4a2f] text-[#fbf8f1] hover:shadow-none"
                        }`}
                      >
                        <ShoppingCart className="w-4 h-4" />
                        {addedToCart
                          ? "Added!"
                          : isOutOfStock
                          ? "Out of Stock"
                          : "Add to Cart"}
                      </button>

                    </div>

                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 gap-3">
                  <ShoppingCart className="w-12 h-12 text-[#7b7166]" />
                  <p className="text-[#2a2521] font-medium">Product not found.</p>
                  <button
                    onClick={closeQuickView}
                    className="text-[#9c4a2f] hover:text-[#7d3a24] text-sm font-medium transition-colors"
                  >
                    Close
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}