"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight } from "lucide-react";
import FreeShippingText from "@/components/shared/FreeShippingText";
import { useFreeShippingThreshold } from "@/lib/useFreeShippingThreshold";
import { formatThreshold } from "@/lib/free-shipping";

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonLink: string;
  bgColor: string;
  imageUrl: string;
}

const DEFAULT_BANNERS: Banner[] = [
  {
    id: "1",
    title: "Ace Your AKU-EB Exams",
    subtitle:
      "Access past papers, structured notes, and complete SLO-based resources built to help you score higher.",
    buttonText: "Shop Resources",
    buttonLink: "/products",
    bgColor: "#ebe3d6",
    imageUrl: "",
  },
  {
    id: "2",
    title: "Comprehensive Study Resources",
    subtitle:
      "High-yield revision notes, topical guides, and complete syllabus packs curated by experienced educators.",
    buttonText: "See New Arrivals",
    buttonLink: "/products?sort=newest",
    bgColor: "#ebe3d6",
    imageUrl: "",
  },
  {
    id: "3",
    title: "Free Delivery Above PKR 5,000",
    subtitle:
      "Order your study packs and desk essentials today with free nationwide shipping across Pakistan.",
    buttonText: "Shop Featured",
    buttonLink: "/products?isFeatured=true",
    bgColor: "#ebe3d6",
    imageUrl: "",
  },
];

const QUICK_TRACKS = [
  { title: "All Study Materials & Gear", meta: "Full storefront catalog", href: "/products" },
  { title: "Featured Picks", meta: "Educator-selected resources", href: "/products?isFeatured=true" },
  { title: "Bundle Deals", meta: "Multi-pack savings", href: "/products?isBundleDeal=true" },
  { title: "Track Existing Order", meta: "Live order lookup by ID", href: "/track-order" },
];

export default function HeroSection() {
  const [banners, setBanners] = useState<Banner[]>(DEFAULT_BANNERS);
  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data.heroBanners?.length > 0) {
          setBanners(data.data.heroBanners);
        }
      })
      .catch(() => {});
  }, []);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (isHovered || banners.length <= 1) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [isHovered, next, banners.length]);

  const freeThreshold = useFreeShippingThreshold();
  const baseBanner = banners[current] || DEFAULT_BANNERS[0];
  // The built-in "Free Delivery Above ..." slide follows the admin's Free Shipping Threshold.
  // Banners the admin wrote themselves are shown exactly as written.
  const isDefaultFreeShipBanner = baseBanner.title === DEFAULT_BANNERS[2].title;
  const banner: Banner = isDefaultFreeShipBanner
    ? freeThreshold > 0
      ? { ...baseBanner, title: `Free Delivery Above ${formatThreshold(freeThreshold)}` }
      : {
          ...baseBanner,
          title: "Study Materials Delivered Across Pakistan",
          subtitle: "Order your study packs and desk essentials today, delivered across Pakistan.",
        }
    : baseBanner;

  return (
    <section
      className="relative bg-[#ebe3d6] border-b border-[rgba(42, 37, 33, 0.13)] overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Primary Hero Copy & Actions */}
          <div className="lg:col-span-7 space-y-6">
            <h1
              className="text-3xl sm:text-5xl lg:text-6xl font-bold text-[#2a2521] leading-[1.08] tracking-[-0.02em]"
              style={{ textWrap: "balance" }}
            >
              {banner.title}
            </h1>

            <p
              className="text-[#2a2521] text-base sm:text-lg leading-relaxed max-w-xl"
              style={{ textWrap: "pretty" }}
            >
              {banner.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href={banner.buttonLink}
                className="inline-flex items-center justify-center gap-2 bg-[#9c4a2f] hover:bg-[#7f3a23] text-[#fbf8f1] font-semibold h-12 px-7 rounded-lg transition-colors duration-150 active:scale-[0.97] text-base"
              >
                {banner.buttonText}
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 bg-[#2a2521]/10 hover:bg-[#2a2521] border border-[#2a2521]/30 text-[#2a2521] hover:text-[#fbf8f1] font-medium h-12 px-6 rounded-lg transition-colors duration-150 text-base"
              >
                Browse Catalog
              </Link>
            </div>

            {/* Quiet Fact Strip */}
            <div className="pt-4 border-t border-[rgba(42, 37, 33, 0.13)] flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
              <div>
                <span className="text-[#2a2521] font-semibold tabular-nums">5+ years</span>
                <span className="text-[#7b7166] ml-1.5">curriculum focus</span>
              </div>
              <div>
                <span className="text-[#2a2521] font-semibold tabular-nums">10,000+</span>
                <span className="text-[#7b7166] ml-1.5">students served</span>
              </div>
              <div>
                <span className="text-[#2a2521] font-semibold tabular-nums">4.9 / 5</span>
                <span className="text-[#7b7166] ml-1.5">student rating</span>
              </div>
            </div>
          </div>

          {/* Right Moment: Study Index Card / Admin Banner Visual */}
          <div className="lg:col-span-5">
            {banner.imageUrl ? (
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[rgba(42, 37, 33, 0.13)] bg-[#f3ede3]">
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="bg-[#2a2521] text-[#fbf8f1] border border-[rgba(42, 37, 33, 0.12)] border-t-4 border-t-[#9c4a2f] rounded-xl overflow-hidden shadow-sps-deep">
                <div className="px-5 py-4 border-b border-[rgba(42, 37, 33, 0.12)] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-[#fbf8f1]" strokeWidth={1.75} />
                    <span className="text-sm font-semibold text-[#fbf8f1]">Study Station Index</span>
                  </div>
                  <span className="text-xs text-[#fbf8f1] font-medium tabular-nums">AKU-EB 2026</span>
                </div>

                <div className="divide-y divide-[rgba(42, 37, 33, 0.10)]">
                  {QUICK_TRACKS.map((track) => (
                    <Link
                      key={track.href}
                      href={track.href}
                      className="flex items-center justify-between px-5 py-3.5 hover:bg-[#2a2521]/50 transition-colors group"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#fbf8f1] transition-colors">
                          {track.title}
                        </p>
                        <p className="text-xs text-[#fbf8f1] mt-0.5">{track.meta}</p>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-[#fbf8f1] group-hover:text-[#fbf8f1] transition-colors shrink-0"
                        strokeWidth={1.75}
                      />
                    </Link>
                  ))}
                </div>

                <div className="px-5 py-3.5 bg-[#f3ede3] border-t border-[rgba(42, 37, 33, 0.13)] flex flex-wrap items-center justify-between gap-2 text-xs text-[#2a2521]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#9c4a2f]" strokeWidth={2} />
                    Cash on delivery nationwide
                  </span>
                  <span><FreeShippingText template="Free delivery over {amount}" /></span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Slide Controls */}
        {banners.length > 1 && (
          <div className="flex items-center justify-between mt-8 pt-4 border-t border-[rgba(42, 37, 33, 0.13)]">
            <div className="flex items-center gap-2">
              {banners.map((b, i) => (
                <button
                  key={b.id || i}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={`View slide ${i + 1}: ${b.title}`}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    i === current
                      ? "w-8 bg-[#9c4a2f]"
                      : "w-2 bg-[#ebe3d6] hover:bg-[#e2d8c8]"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-lg bg-[#f3ede3] hover:bg-[#fbf8f1] border border-[rgba(42, 37, 33, 0.13)] flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="w-9 h-9 rounded-lg bg-[#f3ede3] hover:bg-[#fbf8f1] border border-[rgba(42, 37, 33, 0.13)] flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}