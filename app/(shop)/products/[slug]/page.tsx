"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import RecentlyViewedSection, { saveToRecentlyViewed } from "@/components/shop/RecentlyViewedSection";
import ProductRecommendationCarousel from "@/components/shop/ProductRecommendationCarousel";
import Link from "next/link";
import {
  ShoppingCart,
  Heart,
  Star,
  Minus,
  Plus,
  Share2,
  ChevronRight, ChevronLeft,
  Truck,
  Shield,
  RotateCcw,
  Play,
  ChevronDown,
  Maximize2,
  X,
} from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import ReviewForm from "@/components/shop/ReviewForm";
import RatingBreakdown from "@/components/shop/RatingBreakdown";
import ReviewsList from "@/components/shop/ReviewsList";
import ShareModal from "@/components/shared/ShareModal";

interface ProductMedia {
  id: string;
  url: string;
  alt?: string;
  type: string;
  isMain: boolean;
}

interface VariantOption {
  id: string;
  value: string;
  colorHex?: string;
  imageUrl?: string;
}

interface VariantGroup {
  id: string;
  name: string;
  options: VariantOption[];
}

interface ProductVariant {
  id: string;
  price?: number;
  stock: number;
  image?: string;
  options: VariantOption[];
}

interface Review {
  id: string;
  rating: number;
  title?: string;
  body?: string;
  images: string[];
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
  user: { name?: string; image?: string };
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  regularPrice: number;
  salePrice?: number;
  brandName?: string;
  media: ProductMedia[];
  variantGroups: VariantGroup[];
  variants: ProductVariant[];
  reviews: Review[];
  avgRating: number;
  related: any[];
  category?: {
    name: string;
    slug: string;
    parent?: { name: string; slug: string };
  };
  _count: { reviews: number };
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);
  const [isPicOpenerOpen, setIsPicOpenerOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState<"description" | "reviews">("description");
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [alsoBought, setAlsoBought] = useState<any[]>([]);
  const [affiliateCode, setAffiliateCode] = useState<string | null>(null);
  const { data: session } = useSession();

  const { addItem } = useCartStore();
  const { addItem: addToWishlist, removeItem, isInWishlist } = useWishlistStore();

  useEffect(() => {
    if (!session?.user) return;
    fetch("/api/affiliate/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data?.status === "ACTIVE") {
          setAffiliateCode(d.data.affiliateCode);
        }
      })
      .catch(() => {});
  }, [session]);

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  useEffect(() => {
    setActiveMediaIndex(0);
  }, [selectedOptions]);

  const mediaCountRef = useRef(1);
  const trackedSlugRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isPicOpenerOpen) return;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsPicOpenerOpen(false);
      } else if (e.key === "ArrowLeft") {
        const total = mediaCountRef.current || 1;
        setActiveMediaIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
      } else if (e.key === "ArrowRight") {
        const total = mediaCountRef.current || 1;
        setActiveMediaIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPicOpenerOpen]);

  async function fetchProduct() {
    // 1. Instant render from client cache if available
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem(`prod_cache_${slug}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.slug === slug) {
            setProduct(parsed);
            if (parsed.related?.length) setRelatedProducts(parsed.related);
            setIsLoading(false);
          }
        }
      } catch {}
    }

    try {
      const res = await fetch(`/api/products/${slug}`);
      const data = await res.json();
      if (data.success && data.data) {
        setProduct(data.data);
        if (data.data.related?.length) {
          setRelatedProducts(data.data.related);
        }

        // Cache in sessionStorage for instant subsequent loads
        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem(`prod_cache_${slug}`, JSON.stringify(data.data));
          } catch {}
        }

        // Run non-critical tracking & recommendations once per slug mount
        if (trackedSlugRef.current !== slug) {
          trackedSlugRef.current = slug;
          setTimeout(() => {
            fetch(`/api/products/${slug}/view`, { method: "POST" }).catch(() => {});
            saveToRecentlyViewed(data.data.id);
            fetch("/api/products/recently-viewed", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productId: data.data.id }),
            }).catch(() => {});

            fetch(`/api/products/${slug}/also-bought`)
              .then((r) => r.json())
              .then((d) => { if (d.success) setAlsoBought(d.data); })
              .catch(() => {});
          }, 100);
        }
      }
    } catch {} finally {
      setIsLoading(false);
    }
  }

  if (isLoading) return <ProductDetailSkeleton />;
  if (!product) return <ProductNotFound />;

  const selectedVariant = product.variants.find((v) =>
    v.options.length === Object.values(selectedOptions).filter(Boolean).length &&
    v.options.every((opt) => Object.values(selectedOptions).includes(opt.id))
  );

  const currentPrice = selectedVariant?.price || product.salePrice || product.regularPrice;
  const currentStock = selectedVariant?.stock ?? 0;

  // Check if all groups have a selection
  const hasVariantGroups = product.variantGroups.length > 0;
  const allGroupsSelected = hasVariantGroups
    ? product.variantGroups.every((g) => !!selectedOptions[g.id])
    : true;

  // Find if selected option has an image to display
  const selectedOptionImage = selectedVariant?.image;

  const allMedia: { type: 'IMAGE' | 'VIDEO'; url: string; alt?: string; id: string }[] = [];
  if (selectedOptionImage) {
    let type: 'IMAGE' | 'VIDEO' = 'IMAGE';
    const existing = product?.media?.find((m: any) => m.url === selectedOptionImage);
    if (existing) {
      type = existing.type as 'IMAGE' | 'VIDEO';
    } else if (selectedOptionImage.match(/\.(mp4|webm|ogg|mov|mkv|avi)$/i) || selectedOptionImage.includes('/video/upload/')) {
      type = 'VIDEO';
    }
    allMedia.push({ type, url: selectedOptionImage, alt: product.name, id: 'variant-img' });
  }
  product?.media?.forEach((m: any) => {
    if (m.url !== selectedOptionImage) {
      allMedia.push({ type: m.type as 'IMAGE'|'VIDEO', url: m.url, alt: m.alt || product.name, id: m.id });
    }
  });
  
  const activeMedia = allMedia[activeMediaIndex] || allMedia[0];
  mediaCountRef.current = allMedia.length;

  const isOutOfStock = product.variants.length > 0 && allGroupsSelected && (!selectedVariant || currentStock === 0);
  const isLowStock = currentStock > 0 && currentStock <= 5;
  const inWishlist = isInWishlist(product.id);
  const discount = product.salePrice ? calculateDiscount(product.regularPrice, product.salePrice) : 0;
  const images = product.media.filter((m) => m.type === "IMAGE");
  const videos = product.media.filter((m) => m.type === "VIDEO");

  function handleAddToCart() {
    if (isOutOfStock) return;
    const variantLabel = product!.variantGroups
      .map((g) => g.options.find((o) => o.id === selectedOptions[g.id])?.value)
      .filter(Boolean)
      .join(" / ");

    addItem({
      id: `${product!.id}-${selectedVariant?.id || "default"}`,
      productId: product!.id,
      variantId: selectedVariant?.id,
      name: product!.name,
      unitPrice: currentPrice,
      quantity,
      image: images[0]?.url || "",
      variant: variantLabel,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  }

  function handleWishlist() {
    if (inWishlist) {
      removeItem(product!.id);
    } else {
      addToWishlist({
        id: product!.id,
        productId: product!.id,
        name: product!.name,
        price: currentPrice,
        image: images[0]?.url || "",
      });
    }
  }

  function handleShare() {
    setIsShareModalOpen(true);
  }

  return (
  <>
    {/* JSON-LD Structured Data */}
    {product && (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.shortDescription || product.description,
            image: product.media[0]?.url,
            brand: { "@type": "Brand", name: product.brandName || "SmartPrep Station" },
            offers: {
              "@type": "Offer",
              price: product.salePrice || product.regularPrice,
              priceCurrency: "PKR",
              availability:
                product.variants.some((v) => v.stock > 0)
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              seller: { "@type": "Organization", name: "SmartPrep Station" },
            },
            aggregateRating:
              product._count.reviews > 0
                ? {
                    "@type": "AggregateRating",
                    ratingValue: "4.5",
                    reviewCount: product._count.reviews,
                  }
                : undefined,
          }),
        }}
      />
    )}
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-7xl mx-auto px-4 pt-4 md:pt-8 pb-24 md:pb-12">
        {/* Breadcrumb */}
        <nav className="hidden md:flex items-center gap-2 text-sm text-[#C9C6D6] mb-8 flex-wrap">
          <Link href="/" className="hover:text-[#C9C6D6] transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/products" className="hover:text-[#C9C6D6] transition-colors">Products</Link>
          {product.category && (
            <>
              <ChevronRight className="w-3 h-3" />
              <Link href={`/${product.category.slug}`} className="hover:text-[#C9C6D6] transition-colors">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#C9C6D6] truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
          {/* Image Gallery */}
          <div className="lg:col-span-5 space-y-4">
              <div 
                className="group relative h-[45vh] md:h-auto md:aspect-square w-full bg-[#1D2244] rounded-[5px] md:rounded-2xl overflow-hidden border border-[rgba(201,198,214,0.14)] cursor-pointer"
                onMouseEnter={() => { if (typeof window !== 'undefined' && window.innerWidth >= 768) setIsZooming(true); }}
                onMouseLeave={() => setIsZooming(false)}
                onMouseMove={(e) => {
                  if (typeof window !== 'undefined' && window.innerWidth < 768) return;
                    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - left) / width) * 100;
                  const y = ((e.clientY - top) / height) * 100;
                  setZoomPos({ x, y });
                }}
                onClick={() => {
                  if (activeMedia?.type !== 'VIDEO') {
                    setIsPicOpenerOpen(true);
                  }
                }}
              >
                {!activeMedia ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <ShoppingCart className="w-16 h-16 text-[#9995AD]" />
                  </div>
                ) : activeMedia.type === 'VIDEO' ? (
                  <video key={`vid-${activeMedia.url}`} src={activeMedia.url} controls autoPlay muted playsInline className="w-full h-full object-cover relative z-10" />
                ) : (
                  <img
                    key={`img-${activeMedia.url}`}
                    src={activeMedia.url}
                    alt={activeMedia.alt || product.name}
                    className={`w-full h-full object-cover transition-transform duration-100 ${isZooming ? 'scale-[2.5] cursor-zoom-in' : 'scale-100 cursor-zoom-in'}`}
                    style={isZooming ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` } : {}}
                  />
                )}

                {/* Inbuilt pic opener expand button (both mobile and laptop) */}
                {activeMedia && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsPicOpenerOpen(true);
                    }}
                    className="absolute top-3 right-3 w-9 h-9 md:w-10 md:h-10 bg-[#161A35]/75 hover:bg-[#161A35] text-white hover:text-[#C8FF1F] rounded-full flex items-center justify-center border border-[#C9C6D6]/10 transition-all z-30 shadow-lg pointer-events-auto hover:scale-105"
                    title="Open full picture"
                    aria-label="Open full picture"
                  >
                    <Maximize2 className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                )}

                {/* < > arrows for image on both mobile and bigger devices (laptop/desktop) */}
                {allMedia.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setActiveMediaIndex((prev) => (prev === 0 ? allMedia.length - 1 : prev - 1));
                      }}
                      className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-9 h-9 md:w-11 md:h-11 bg-[#161A35]/75 hover:bg-[#161A35] text-white hover:text-[#C8FF1F] hover:scale-105 hover:border-[#C8FF1F]/50 border border-[#C9C6D6]/10 rounded-full flex items-center justify-center transition-all z-30 pointer-events-auto cursor-pointer shadow-lg"
                      aria-label="Previous image"
                      title="Previous image"
                    >
                      <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setActiveMediaIndex((prev) => (prev === allMedia.length - 1 ? 0 : prev + 1));
                      }}
                      className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 w-9 h-9 md:w-11 md:h-11 bg-[#161A35]/75 hover:bg-[#161A35] text-white hover:text-[#C8FF1F] hover:scale-105 hover:border-[#C8FF1F]/50 border border-[#C9C6D6]/10 rounded-full flex items-center justify-center transition-all z-30 pointer-events-auto cursor-pointer shadow-lg"
                      aria-label="Next image"
                      title="Next image"
                    >
                      <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                    <div className="absolute bottom-3 md:bottom-4 right-3 md:right-4 bg-[#161A35]/85 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-md z-30 pointer-events-none font-medium border border-[#C9C6D6]/10">
                      {activeMediaIndex + 1} / {allMedia.length}
                    </div>
                  </>
                )}
              </div>

              {allMedia.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1.5 mt-3 md:mt-4 hide-scrollbar">
                  {allMedia.map((m, index) => (
                    <button
                      key={`${m.id}-${index}`}
                      type="button"
                      onClick={() => setActiveMediaIndex(index)}
                      aria-label={`View media ${index + 1}`}
                      className={`shrink-0 w-14 h-14 md:w-16 md:h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                        activeMediaIndex === index ? "border-[#C8FF1F]" : "border-[rgba(201,198,214,0.14)] hover:border-[#C8FF1F]/50"
                      }`}
                    >
                      {m.type === 'VIDEO' ? (
                        <div className="relative w-full h-full bg-[#101329] flex items-center justify-center">
                          <Play className="w-5 h-5 text-[#C8FF1F] fill-current" />
                        </div>
                      ) : (
                        <img src={m.url} alt={m.alt} className="w-full h-full object-cover" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="lg:col-span-7 space-y-4 md:space-y-6">
              {/* Top Row: Title + Action Icons */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {product.brandName && (
                    <p className="text-[#C8FF1F] text-sm font-medium uppercase tracking-wider mb-2">{product.brandName}</p>
                  )}
                  <h1 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] leading-snug">{product.name}</h1>
                </div>
                <div className="flex gap-4 text-[#C9C6D6] pt-1 shrink-0">
                  <button onClick={handleWishlist} className={`transition-colors ${inWishlist ? "text-red-500" : "hover:text-[#C9C6D6]"}`}>
                    <Heart className={`w-6 h-6 ${inWishlist ? "fill-current" : ""}`} />
                  </button>
                  <button onClick={handleShare} className="transition-colors hover:text-[#C9C6D6]">
                    <Share2 className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Ratings */}
              {product._count.reviews > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${star <= Math.round(product.avgRating) ? "text-[#C8FF1F] fill-current" : "text-[#9995AD]"}`}
                      />
                    ))}
                  </div>
                  <span className="text-[#C9C6D6] text-sm tabular-nums">
                    {product.avgRating} ({product._count.reviews} {product._count.reviews === 1 ? "review" : "reviews"})
                  </span>
                </div>
              )}

              {/* Prices */}
              <div className="flex items-end gap-3 flex-wrap pb-2">
                <span className="text-3xl md:text-4xl font-bold text-[#C9C6D6] tabular-nums">{formatPrice(currentPrice)}</span>
                {product.salePrice && (
                  <>
                    <span className="text-xl text-[#9995AD] line-through mb-1 tabular-nums">{formatPrice(product.regularPrice)}</span>
                    {discount > 0 && (
                      <span className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] text-[#C8FF1F] text-xs font-semibold px-2 py-1 rounded mb-1 tabular-nums">-{discount}%</span>
                    )}
                  </>
                )}
              </div>

                {product.variantGroups.map((group, groupIdx) => {
                const previouslySelectedOptionIds = product.variantGroups
                  .slice(0, groupIdx)
                  .map((g) => selectedOptions[g.id])
                  .filter(Boolean);
  
                const availableOptionIds = new Set<string>();
                for (const variant of product.variants) {
                  const variantOptionIds = variant.options.map((o) => o.id);
                  const matchesPrevious = previouslySelectedOptionIds.every((prevId) =>
                    variantOptionIds.includes(prevId)
                  );
                  if (matchesPrevious) {
                    for (const opt of variant.options) {
                      if (group.options.some((go) => go.id === opt.id)) {
                        availableOptionIds.add(opt.id);
                      }
                    }
                  }
                }
  
                return (
                  <div key={group.id} className="space-y-3">
                    <label className="block text-[#C9C6D6] font-medium text-sm">
                      {group.name}: <span className="text-[#C8FF1F] font-normal ml-1">
                        {selectedOptions[group.id] ? group.options.find(o => o.id === selectedOptions[group.id])?.value : "Select one"}
                      </span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {group.options.map((option) => {
                        const isAvailable = product.variants.length === 0 || availableOptionIds.has(option.id);
                        const isSelected = selectedOptions[group.id] === option.id;
                        return (
                          <button
                            key={option.id}
                            disabled={!isAvailable}
                            onClick={() => {
                              setSelectedOptions((prev) => {
                                const updated = { ...prev, [group.id]: option.id };
                                product.variantGroups.slice(groupIdx + 1).forEach((g) => {
                                  delete updated[g.id];
                                });
                                return updated;
                              });
                            }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                              isSelected
                                ? "bg-[#C8FF1F]/10 border-[#C8FF1F] text-[#C8FF1F]"
                                : isAvailable
                                ? "bg-[#1D2244] border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:border-[#C8FF1F]/50 hover:text-[#C9C6D6]"
                                : "bg-[#1D2244]/30 border-[rgba(201,198,214,0.14)] text-[#9995AD] line-through cursor-not-allowed"
                            }`}
                          >
                            {option.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              
                {!isOutOfStock && (
                <div className="flex items-center gap-3 pt-2">
                <p className="text-[#C9C6D6] font-medium text-sm">Quantity</p>
                <div className="flex items-center gap-0 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#252B54] transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-[#C9C6D6] font-medium tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(currentStock || 99, quantity + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#252B54] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

              {hasVariantGroups && !allGroupsSelected && (
                <p className="text-xs text-[#C8FF1F] pt-1">
                  Select {product.variantGroups.filter((g) => !selectedOptions[g.id]).map((g) => g.name).join(", ")} to add to cart.
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
                    className="flex-1 flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:bg-[#1D2244] disabled:text-[#9995AD] disabled:border disabled:border-[rgba(201,198,214,0.14)] text-[#161A35] font-semibold py-3.5 px-6 rounded-lg transition-colors text-base active:scale-[0.97]"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {addedToCart
                      ? "Added to Cart"
                      : isOutOfStock
                      ? "Out of Stock"
                      : "Add to Cart"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isOutOfStock || (hasVariantGroups && !allGroupsSelected)) return;
                      const variantLabel = product.variantGroups
                        .map((g) => g.options.find((o) => o.id === selectedOptions[g.id])?.value)
                        .filter(Boolean)
                        .join(" / ");
                      useCartStore.getState().setBuyNowItem({
                        id: `${product.id}-${selectedVariant?.id || "default"}`,
                        productId: product.id,
                        variantId: selectedVariant?.id,
                        name: product.name,
                        unitPrice: currentPrice,
                        quantity,
                        image: images[0]?.url || "",
                        variant: variantLabel,
                      });
                      window.location.href = "/checkout";
                    }}
                    disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
                    className="flex-1 flex items-center justify-center bg-[#161A35] hover:bg-[#1D2244] border border-[rgba(201,198,214,0.14)] hover:border-[#C8FF1F] disabled:border-[rgba(201,198,214,0.14)] disabled:text-[#9995AD] text-[#C9C6D6] hover:text-[#C8FF1F] font-semibold py-3.5 px-6 rounded-lg transition-colors text-base active:scale-[0.97]"
                  >
                    {isOutOfStock
                      ? "Out of Stock"
                      : "Buy Now"}
                  </button>
                </div>

            </div>
          </div>

          {/* Description & Reviews Tabs */}
        <div className="mb-16">
          <div className="flex gap-1 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-1 w-fit mb-6">
            {(["description", "reviews"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                  activeTab === tab ? "bg-[#C8FF1F] text-[#161A35]" : "text-[#C9C6D6] hover:text-[#C9C6D6]"
                }`}
              >
                {tab === "reviews" ? `Reviews (${product._count.reviews})` : "Description"}
              </button>
            ))}
          </div>

          {activeTab === "description" ? (
            <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6">
              {product.description ? (
                <div className="text-[#C9C6D6] leading-relaxed whitespace-pre-wrap">{product.description}</div>
              ) : (
                <p className="text-[#C9C6D6]">No description available.</p>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <RatingBreakdown
                avgRating={product.avgRating}
                totalPriceReviews={product._count.reviews}
                breakdown={product.reviews.reduce((acc: any, r) => {
                  acc[r.rating] = (acc[r.rating] || 0) + 1;
                  return acc;
                }, {})}
              />
              <ReviewForm productSlug={product.slug} onSubmitted={() => setTimeout(fetchProduct, 5000)} />
              <ReviewsList reviews={product.reviews} productSlug={product.slug} />
            </div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 border-t border-[rgba(201,198,214,0.14)] pt-8">
            <ProductRecommendationCarousel
              title="Related Products"
              subtitle="You might also like"
              products={relatedProducts}
            />
          </div>
        )}

        {alsoBought.length > 0 && (
          <div className="mt-8 border-t border-[rgba(201,198,214,0.14)] pt-8">
            <ProductRecommendationCarousel
              title="Customers Also Bought"
              subtitle="Frequently bought together"
              products={alsoBought}
              accentColor="text-[#C9C6D6]"
            />
          </div>
        )}

        <RecentlyViewedSection excludeSlug={slug} />
      </div>

      {/* Mobile Sticky Add to Cart */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#101329]/95 backdrop-blur border-t border-[rgba(201,198,214,0.14)] md:hidden z-50">
          <div className="flex items-center gap-3 max-w-lg mx-auto">
            <div>
              <p className="text-[#C9C6D6] font-bold">{formatPrice(currentPrice)}</p>
              {product.salePrice && (
                <p className="text-[#C9C6D6] text-xs line-through">{formatPrice(product.regularPrice)}</p>
              )}
            </div>
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
              className="flex-1 flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:bg-[#1D2244]/50 disabled:text-[#C9C6D6] text-[#161A35] font-bold py-3 rounded-xl transition-colors"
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

      {/* Inbuilt Picture Opener Modal (same tab, mobile and laptop) */}
      {isPicOpenerOpen && (
        <div
          className="fixed inset-0 z-[9999] bg-[#161A35]/95 backdrop-blur-md flex flex-col justify-between p-3 md:p-6 select-none animate-in fade-in duration-200"
          onClick={() => setIsPicOpenerOpen(false)}
        >
          {/* Top Header Bar */}
          <div
            className="w-full flex items-center justify-between z-10 px-2 py-1 max-w-7xl mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-[#C9C6D6] min-w-0">
              <span className="font-semibold text-sm md:text-base text-[#C9C6D6] truncate max-w-[200px] sm:max-w-md">
                {product.name}
              </span>
              {allMedia.length > 1 && (
                <span className="shrink-0 text-xs text-[#C9C6D6] bg-[#1D2244]/10 px-2.5 py-0.5 rounded-full border border-[#C9C6D6]/10">
                  {activeMediaIndex + 1} / {allMedia.length}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsPicOpenerOpen(false)}
              className="w-10 h-10 rounded-full bg-[#1D2244]/10 hover:bg-[#C8FF1F] text-[#161A35] hover:text-[#161A35] flex items-center justify-center transition-colors shadow-lg ml-4 shrink-0 cursor-pointer"
              title="Close (Esc)"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Image / Media with < > buttons */}
          <div
            className="relative flex-1 w-full flex items-center justify-center overflow-hidden my-2 max-w-7xl mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {allMedia.length > 1 && (
              <button
                type="button"
                onClick={() => setActiveMediaIndex((prev) => (prev === 0 ? allMedia.length - 1 : prev - 1))}
                className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 md:w-14 md:h-14 bg-[#161A35]/85 hover:bg-[#C8FF1F] text-[#161A35] hover:text-[#161A35] rounded-full flex items-center justify-center transition-all z-20 shadow-2xl border border-[#C9C6D6]/20 hover:scale-105 cursor-pointer"
                aria-label="Previous image"
                title="Previous (Left arrow)"
              >
                <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
              </button>
            )}

            <div className="relative max-w-full max-h-[75vh] md:max-h-[80vh] flex items-center justify-center">
              {activeMedia?.type === 'VIDEO' ? (
                <video
                  src={activeMedia.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[75vh] md:max-h-[80vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
                />
              ) : (
                <img
                  src={activeMedia?.url}
                  alt={activeMedia?.alt || product.name}
                  className="max-h-[75vh] md:max-h-[80vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
                />
              )}
            </div>

            {allMedia.length > 1 && (
              <button
                type="button"
                onClick={() => setActiveMediaIndex((prev) => (prev === allMedia.length - 1 ? 0 : prev + 1))}
                className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 md:w-14 md:h-14 bg-[#161A35]/85 hover:bg-[#C8FF1F] text-[#161A35] hover:text-[#161A35] rounded-full flex items-center justify-center transition-all z-20 shadow-2xl border border-[#C9C6D6]/20 hover:scale-105 cursor-pointer"
                aria-label="Next image"
                title="Next (Right arrow)"
              >
                <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnails */}
          {allMedia.length > 1 && (
            <div
              className="flex items-center justify-center gap-2 overflow-x-auto max-w-full py-2 px-4 z-10 hide-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              {allMedia.map((m, idx) => (
                <button
                  key={`lightbox-thumb-${idx}`}
                  type="button"
                  onClick={() => setActiveMediaIndex(idx)}
                  className={`relative shrink-0 w-12 h-12 md:w-16 md:h-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    activeMediaIndex === idx
                      ? "border-[#C8FF1F] scale-105 shadow-md shadow-[#C8FF1F]/30"
                      : "border-[#C9C6D6]/20 opacity-60 hover:opacity-100"
                  }`}
                >
                  {m.type === 'VIDEO' ? (
                    <div className="w-full h-full bg-[#1D2244] flex items-center justify-center">
                      <Play className="w-4 h-4 text-[#C8FF1F] fill-current" />
                    </div>
                  ) : (
                    <img src={m.url} alt={m.alt} className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title={product?.name || "SmartPrep Station"}
        text={`Check out ${product?.name} at SmartPrep Station!`}
        url={
          typeof window !== "undefined"
            ? affiliateCode
              ? `${window.location.origin}${window.location.pathname}?ref=${affiliateCode}`
              : window.location.href
            : undefined
        }
      />
    </>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-square bg-[#1D2244] rounded-xl" />
          <div className="space-y-4">
            <div className="h-4 bg-[#101329] rounded w-1/4" />
            <div className="h-8 bg-[#101329] rounded w-3/4" />
            <div className="h-6 bg-[#101329] rounded w-1/3" />
            <div className="h-4 bg-[#101329] rounded w-full" />
            <div className="h-4 bg-[#101329] rounded w-2/3" />
            <div className="h-12 bg-[#101329] rounded w-full mt-4" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductNotFound() {
  return (
    <div className="min-h-screen bg-[#161A35] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <ShoppingCart className="w-10 h-10 text-[#C8FF1F] mx-auto mb-4" strokeWidth={1.5} />
        <h1 className="text-2xl font-bold text-[#C9C6D6] mb-2">Product Not Found</h1>
        <p className="text-[#C9C6D6] mb-6 text-sm">This product doesn&apos;t exist or has been removed.</p>
        <Link href="/products" className="inline-block bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-semibold py-2.5 px-6 rounded-lg text-sm transition-colors">
          Browse Products
        </Link>
      </div>
    </div>
  );
}