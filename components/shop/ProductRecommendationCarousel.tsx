"use client";

import { useRef } from "react";
import ProductCard from "./ProductCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Product {
  id: string;
  name: string;
  slug: string;
  regularPrice: number;
  salePrice?: number | null;
  soldCount?: number;
  media: { url: string; alt?: string }[];
  variants: { stock: number }[];
  _count?: { reviews: number };
}

interface Props {
  title: string;
  subtitle?: string;
  products: Product[];
  accentColor?: string;
}

export default function ProductRecommendationCarousel({
  title,
  products,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Deduplicate by id defensively to prevent React key collisions
  const uniqueProducts = products.filter(
    (p, idx, arr) => arr.findIndex((item) => item.id === p.id) === idx
  );

  if (uniqueProducts.length === 0) return null;

  function scroll(direction: "left" | "right") {
    if (!scrollRef.current) return;
    const amount = 300;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }

  return (
    <div className="py-8">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold text-[#C9C6D6]">{title}</h2>

        {uniqueProducts.length > 2 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label={`Scroll ${title} left`}
              className="w-8 h-8 bg-[#1D2244] hover:bg-[#252B54] border border-[rgba(201,198,214,0.14)] rounded-lg flex items-center justify-center text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label={`Scroll ${title} right`}
              className="w-8 h-8 bg-[#1D2244] hover:bg-[#252B54] border border-[rgba(201,198,214,0.14)] rounded-lg flex items-center justify-center text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory hide-scrollbar"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {uniqueProducts.map((product) => (
          <div
            key={product.id}
            className="w-[calc(50%-0.5rem)] sm:w-56 shrink-0 snap-start flex"
          >
            <div className="w-full">
              <ProductCard product={product} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}