"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import OptimizedImage from "@/components/shared/OptimizedImage";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { ArrowRight, ShoppingCart } from "lucide-react";

export default function BundleDealsSection() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?isBundleDeal=true&limit=8")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setProducts(data.data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  if (!isLoading && products.length === 0) return null;

  const singleBundle = !isLoading && products.length === 1 ? products[0] : null;
  const singleStock = singleBundle?.variants
    ? singleBundle.variants.reduce((sum: number, v: any) => sum + v.stock, 0)
    : 0;
  const singleOutOfStock = Boolean(
    singleBundle?.variants && singleBundle.variants.length > 0 && singleStock === 0
  );
  const singleDiscount = singleBundle?.salePrice
    ? calculateDiscount(singleBundle.regularPrice, singleBundle.salePrice)
    : 0;

  return (
    <section className="py-12 md:py-16 bg-[#101329]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-8 gap-4">
          <h2 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] tracking-[-0.01em]">
            Bundle Deals
          </h2>
          <Link
            href="/products?isBundleDeal=true"
            className="flex items-center gap-1.5 text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors text-sm font-medium shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : singleBundle ? (
          /* Single bundle spotlight layout to avoid 75% empty 4-column row */
          <Link
            href={`/products?open=${singleBundle.slug}`}
            className="group grid grid-cols-1 md:grid-cols-12 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] rounded-xl overflow-hidden transition-colors"
          >
            <div className="md:col-span-4 aspect-[16/10] md:aspect-auto md:min-h-[220px] bg-[#1D1673] relative flex items-center justify-center">
              {singleBundle.media?.[0]?.url ? (
                <OptimizedImage
                  src={singleBundle.media[0].url}
                  alt={singleBundle.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <ShoppingCart className="w-12 h-12 text-[#9995AD]" strokeWidth={1.5} />
              )}
            </div>
            <div className="md:col-span-8 p-6 md:p-8 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {singleDiscount > 0 && (
                    <span className="bg-[#C8FF1F] text-[#161A35] text-xs font-semibold px-2.5 py-0.5 rounded-md tabular-nums">
                      Save {singleDiscount}%
                    </span>
                  )}
                  {singleOutOfStock && (
                    <span className="bg-[#101329] text-[#C9C6D6] text-xs font-medium px-2.5 py-0.5 rounded-md">
                      Out of Stock
                    </span>
                  )}
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-[#C9C6D6] group-hover:text-[#C8FF1F] transition-colors">
                  {singleBundle.name}
                </h3>
                {singleBundle.shortDescription && (
                  <p className="text-[#C9C6D6] text-sm md:text-base mt-2 max-w-2xl">
                    {singleBundle.shortDescription}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[rgba(201,198,214,0.14)]">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold text-[#C9C6D6] tabular-nums">
                    {formatPrice(singleBundle.salePrice || singleBundle.regularPrice)}
                  </span>
                  {singleBundle.salePrice && (
                    <span className="text-sm text-[#9995AD] line-through tabular-nums">
                      {formatPrice(singleBundle.regularPrice)}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8FF1F]">
                  View Bundle <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </span>
              </div>
            </div>
          </Link>
        ) : (
          <div
            className={`flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 ${
              products.length <= 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"
            } hide-scrollbar`}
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
