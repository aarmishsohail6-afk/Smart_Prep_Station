"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import { ArrowRight, Eye, ShoppingBag } from "lucide-react";

export default function TrendingSection() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products/trending")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setProducts(
            data.data.map((p: any) => ({ ...p, isTrending: true }))
          );
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  if (!isLoading && products.length === 0) return null;

  const totalViews = products.reduce((sum, p) => sum + (p.viewCount || 0), 0);
  const totalSold = products.reduce((sum, p) => sum + (p.soldCount || 0), 0);

  return (
    <section className="py-12 md:py-16 bg-[#101329]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] tracking-[-0.01em]">
              Trending Now
            </h2>
            {!isLoading && (totalViews > 0 || totalSold > 0) && (
              <div className="flex flex-wrap items-center gap-6 mt-2 text-sm text-[#9995AD] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-[#C9C6D6]" strokeWidth={1.5} />
                  <strong className="text-[#C9C6D6] font-medium">{totalViews.toLocaleString()}</strong> views this week
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#C9C6D6]" strokeWidth={1.5} />
                  <strong className="text-[#C9C6D6] font-medium">{totalSold.toLocaleString()}</strong> sold this week
                </span>
              </div>
            )}
          </div>
          <Link
            href="/products?sort=trending"
            className="flex items-center gap-1.5 text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors text-sm font-medium shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid-cols-2 lg:grid-cols-4 hide-scrollbar">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="min-w-[76vw] sm:min-w-0 snap-start">
                <ProductCardSkeleton />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid-cols-2 lg:grid-cols-4 hide-scrollbar">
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