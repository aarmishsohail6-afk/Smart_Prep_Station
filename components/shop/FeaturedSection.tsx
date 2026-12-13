"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import { ArrowRight } from "lucide-react";

export default function FeaturedSection() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products/featured")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setProducts(data.data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  if (!isLoading && products.length === 0) return null;

  const gridCols =
    products.length === 3
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <section className="py-12 md:py-16 bg-[#161A35]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-8 gap-4">
          <h2 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] tracking-[-0.01em]">
            Featured Products
          </h2>
          <Link
            href="/products?isFeatured=true"
            className="flex items-center gap-1.5 text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors text-sm font-medium shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid-cols-2 lg:grid-cols-3 hide-scrollbar">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="min-w-[76vw] sm:min-w-0 snap-start">
                <ProductCardSkeleton />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 ${gridCols} hide-scrollbar`}
          >
            {products.slice(0, 4).map((product) => (
              <div key={product.id} className="min-w-[76vw] sm:min-w-0 snap-start flex">
                <div className="w-full">
                  <ProductCard product={product} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}