"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string | null;
  _count: { products: number };
}

export default function CategoriesSection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setCategories(data.data.filter((c: any) => !c.parentId));
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  if (isLoading || categories.length === 0) return null;

  const desktopCols =
    categories.length === 4
      ? "lg:grid-cols-4"
      : categories.length === 2
      ? "lg:grid-cols-2"
      : "lg:grid-cols-3";

  return (
    <section className="py-12 md:py-16 bg-[#161A35] border-b border-[rgba(201,198,214,0.14)]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between mb-8 gap-4">
          <h2 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] tracking-[-0.01em]">
            Shop by Category
          </h2>
          <Link
            href="/products"
            className="text-sm font-medium text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors inline-flex items-center gap-1.5 shrink-0"
          >
            All Categories <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {/* Mobile Grid: readable multi-line titles without truncation */}
        <div className="grid grid-cols-2 sm:hidden gap-3">
          {categories.map((cat) => (
            <Link
              key={`${cat.id}_mobile`}
              href={`/${cat.slug}`}
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#1D2244] border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] gap-2 min-h-[68px] transition-colors"
            >
              <div className="min-w-0">
                <h3 className="text-[#C9C6D6] font-medium text-sm leading-snug line-clamp-2">
                  {cat.name}
                </h3>
                <p className="text-[#9995AD] text-xs mt-1 tabular-nums">
                  {cat._count.products === 1
                    ? "1 product"
                    : `${cat._count.products} products`}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#9995AD] shrink-0" strokeWidth={1.5} />
            </Link>
          ))}
        </div>

        {/* Tablet & Desktop Grid */}
        <div className={`hidden sm:grid grid-cols-2 ${desktopCols} gap-4`}>
          {categories.map((cat) =>
            cat.image ? (
              <Link
                key={cat.id}
                href={`/${cat.slug}`}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] transition-colors"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101329]/95 via-[#161A35]/35 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
                  <div>
                    <h3 className="text-[#C9C6D6] font-semibold text-lg leading-snug">
                      {cat.name}
                    </h3>
                    <p className="text-[#C9C6D6] text-xs mt-1 tabular-nums">
                      {cat._count.products === 1
                        ? "1 product"
                        : `${cat._count.products} products`}
                    </p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#C8FF1F] transition-colors shrink-0 mb-1"
                    strokeWidth={1.75}
                  />
                </div>
              </Link>
            ) : (
              <Link
                key={cat.id}
                href={`/${cat.slug}`}
                className="group p-5 rounded-xl bg-[#1D2244] hover:bg-[#252B54] border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] transition-colors flex flex-col justify-between min-h-[128px]"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[#C9C6D6] font-semibold text-base leading-snug group-hover:text-[#C8FF1F] transition-colors">
                    {cat.name}
                  </h3>
                  <ArrowRight
                    className="w-4 h-4 text-[#9995AD] group-hover:text-[#C8FF1F] transition-colors shrink-0 mt-0.5"
                    strokeWidth={1.5}
                  />
                </div>
                <p className="text-[#9995AD] text-sm mt-4 tabular-nums">
                  {cat._count.products === 1
                    ? "1 product"
                    : `${cat._count.products} products`}
                </p>
              </Link>
            )
          )}
        </div>
      </div>
    </section>
  );
}