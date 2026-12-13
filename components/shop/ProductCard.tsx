"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Heart, ShoppingCart, Star } from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";
import OptimizedImage from "@/components/shared/OptimizedImage";

interface ProductVariant {
  stock: number;
  options?: { id: string }[];
}

interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  regularPrice: number;
  salePrice?: number | null;
  media: { url: string; alt?: string }[];
  variants?: ProductVariant[];
  variantGroups?: { id: string }[];
  _count?: { reviews?: number; variantGroups?: number };
  /** Explicit flag set by API — true if this product has selectable variant groups */
  hasVariants?: boolean;
  soldCount?: number;
  viewCount?: number;
  isBestseller?: boolean;
  isTrending?: boolean;
}

/**
 * Determines if a product requires variant selection before purchasing.
 * A product has variants when it has one or more VariantGroups (e.g. Grade, Subject, Size).
 */
function detectHasVariants(product: Product): boolean {
  if (typeof product.hasVariants === "boolean") {
    return product.hasVariants;
  }
  if (Array.isArray(product.variantGroups) && product.variantGroups.length > 0) {
    return true;
  }
  if (
    product._count &&
    typeof product._count.variantGroups === "number" &&
    product._count.variantGroups > 0
  ) {
    return true;
  }
  if (Array.isArray(product.variants) && product.variants.length > 1) {
    return true;
  }
  if (
    Array.isArray(product.variants) &&
    product.variants.some((v) => Array.isArray(v.options) && v.options.length > 0)
  ) {
    return true;
  }
  return false;
}

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const { addItem } = useCartStore();
  const { addItem: addToWishlist, removeItem, isInWishlist } = useWishlistStore();
  const { openQuickView } = useUIStore();

  const inWishlist = isInWishlist(product.id);

  const productHasVariants = detectHasVariants(product);
  const totalStock = product.variants
    ? product.variants.reduce((sum, v) => sum + v.stock, 0)
    : 0;
  const isOutOfStock = Boolean(
    product.variants && product.variants.length > 0 && totalStock === 0
  );
  const discount = product.salePrice
    ? calculateDiscount(product.regularPrice, product.salePrice)
    : 0;

  // Show Quick Add only for simple products (no variant selection required)
  const showQuickAdd = !productHasVariants;

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || productHasVariants) return;
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      unitPrice: product.salePrice || product.regularPrice,
      quantity: 1,
      image: product.media[0]?.url || "",
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeItem(product.id);
    } else {
      addToWishlist({
        id: product.id,
        productId: product.id,
        name: product.name,
        price: product.salePrice || product.regularPrice,
        image: product.media[0]?.url || "",
      });
      fetch("/api/account/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      }).catch(() => {});
    }
  }

  return (
    <div
      className="group relative h-full flex flex-col bg-[#1D2244] border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] rounded-xl overflow-hidden cursor-pointer transition-colors duration-150"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => router.push(`/products/${product.slug}`)}
    >
      {/* Product Image */}
      <div className="relative w-full aspect-square bg-[#101329] shrink-0 overflow-hidden">
        {product.media[0] ? (
          <OptimizedImage
            src={product.media[0]?.url || ""}
            alt={product.media[0]?.alt || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingCart className="w-10 h-10 text-[#9995AD]" strokeWidth={1.5} />
          </div>
        )}

        {/* Quick View Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            openQuickView(product.slug);
          }}
          className="hidden md:inline-flex items-center justify-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#161A35]/95 hover:bg-[#C8FF1F] text-[#C9C6D6] hover:text-[#161A35] border border-[rgba(201,198,214,0.14)] text-xs font-semibold px-3.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-20"
        >
          Quick View
        </button>

        {/* Badges (left-aligned without stretching) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 z-10">
          {discount > 0 && (
            <span className="bg-[#C8FF1F] text-[#161A35] text-[11px] font-semibold px-2 py-0.5 rounded tabular-nums">
              -{discount}%
            </span>
          )}
          {product.isBestseller && (
            <span className="hidden md:inline-block bg-[#161A35]/90 text-[#C8FF1F] border border-[rgba(201,198,214,0.14)] text-[11px] font-medium px-2 py-0.5 rounded">
              Bestseller
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-[#101329]/90 text-[#C9C6D6] border border-[rgba(201,198,214,0.14)] text-[11px] font-medium px-2 py-0.5 rounded">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className={`hidden md:flex absolute top-2.5 right-2.5 w-8 h-8 rounded-lg items-center justify-center transition-opacity duration-150 z-10 ${
            inWishlist
              ? "bg-red-500 text-white opacity-100"
              : "bg-[#161A35]/75 text-[#C9C6D6] opacity-0 group-hover:opacity-100 border border-[rgba(201,198,214,0.14)]"
          }`}
        >
          <Heart className={`w-4 h-4 ${inWishlist ? "fill-current" : ""}`} strokeWidth={1.75} />
        </button>

        {/* Quick Add button — ONLY rendered for products WITHOUT variants */}
        {showQuickAdd && (
          <div
            className={`hidden md:block absolute bottom-0 left-0 right-0 p-2.5 transition-opacity duration-150 z-10 ${
              isHovered ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="w-full bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:bg-[#101329] disabled:text-[#9995AD] text-[#161A35] font-semibold py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 active:scale-[0.97]"
            >
              <ShoppingCart className="w-3.5 h-3.5" strokeWidth={2} />
              {addedToCart ? "Added" : isOutOfStock ? "Out of Stock" : "Quick Add"}
            </button>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-3 md:p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          {product.shortDescription && (
            <p className="hidden md:block text-[#9995AD] text-xs mb-1 truncate">
              {product.shortDescription}
            </p>
          )}
          <h3 className="text-[#C9C6D6] font-medium text-sm leading-snug line-clamp-2">
            {product.name}
          </h3>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 min-h-[18px]">
            {Boolean(product._count?.reviews && product._count.reviews > 0) && (
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#C8FF1F] fill-current" strokeWidth={1.5} />
                <span className="text-[#C9C6D6] text-xs tabular-nums">
                  {product._count?.reviews}
                </span>
              </div>
            )}
            {product.soldCount !== undefined && product.soldCount > 0 && (
              <span className="hidden md:inline text-[#9995AD] text-xs tabular-nums">
                {product.soldCount} sold
              </span>
            )}
            {product.isTrending && product.viewCount !== undefined && (
              <span className="hidden md:inline-flex items-center gap-1 text-[#C9C6D6] text-xs tabular-nums">
                <Eye className="w-3 h-3" strokeWidth={1.5} />
                {product.viewCount}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-baseline gap-2 pt-1 flex-wrap">
          <span className="text-[#C9C6D6] font-semibold text-sm md:text-base tabular-nums">
            {formatPrice(product.salePrice || product.regularPrice)}
          </span>
          {product.salePrice && (
            <span className="text-[#9995AD] text-xs md:text-sm line-through tabular-nums">
              {formatPrice(product.regularPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}