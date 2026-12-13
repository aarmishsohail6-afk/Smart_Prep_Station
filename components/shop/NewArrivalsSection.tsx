"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import FadeInSection from "@/components/shared/FadeInSection";
import { ArrowRight, Sparkles } from "lucide-react";

export default function NewArrivalsSection() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products/new-arrivals")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setProducts(data.data);
        setIsLoading(false);
      });
  }, []);

  return (
    <FadeInSection>
      <section className="py-20 bg-[#101329]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-[#C8FF1F] text-sm font-medium uppercase tracking-wider mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Just arrived
              </p>
              <h2 className="text-3xl font-bold text-[#C9C6D6]">New Arrivals</h2>
            </div>
            <Link
              href="/products?sort=newest"
              className="hidden md:flex items-center gap-2 text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors text-sm font-medium"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 py-12 -my-12 sm:py-0 sm:my-0 -mx-5 px-5 sm:mx-0 sm:px-0 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 hide-scrollbar">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[85vw] sm:min-w-0 snap-center"><ProductCardSkeleton /></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[#C9C6D6]">No products yet.</p>
            </div>
          ) : (
            <div className="flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 py-12 -my-12 sm:py-0 sm:my-0 -mx-5 px-5 sm:mx-0 sm:px-0 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 hide-scrollbar">
                {products.map((product) => (
                  <div key={product.id} className="min-w-[85vw] sm:min-w-0 snap-center">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
          )}
        </div>
      </section>
    </FadeInSection>
  );
}