"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import ProductCard from "@/components/shop/ProductCard";
import ProductCardSkeleton from "@/components/shop/ProductCardSkeleton";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export default function CategoryPage() {
  const params = useParams();
  const slug = params.category as string;

  const [products, setProducts] = useState<any[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    fetchProducts();
  }, [slug, page, sort]);

  async function fetchProducts() {
    setIsLoading(true);
    const res = await fetch(
      `/api/categories/${slug}/products?page=${page}&sort=${sort}`
    );
    const data = await res.json();

    if (data.success) {
      setProducts(data.data);
      setPagination(data.pagination);
    }
    setIsLoading(false);

    // Get category name
    const catRes = await fetch("/api/categories");
    const catData = await catRes.json();
    if (catData.success) {
      const cat = catData.data.find((c: any) => c.slug === slug);
      if (cat) setCategoryName(cat.name);
    }
  }

  return (
    <div className="bg-[#f3ede3]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-[#2a2521] mb-6">
          <Link href="/" className="hover:text-[#2a2521] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href="/products"
            className="hover:text-[#2a2521] transition-colors"
          >
            Products
          </Link>
          <span>/</span>
          <span className="text-[#2a2521]">{categoryName || slug}</span>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-normal font-[family-name:var(--font-newsreader)] text-[#2a2521]">
            {categoryName || slug}
          </h1>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none bg-[#fbf8f1] border border-[rgba(42,37,33,0.13)] rounded-lg px-4 py-2.5 pr-8 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f] cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2a2521] pointer-events-none" />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[#2a2521] text-lg mb-4">
              No products in this category yet.
            </p>
            <Link
              href="/products"
              className="bg-[#2a2521] hover:bg-[#9c4a2f] text-[#fbf8f1] font-bold py-2.5 px-6 rounded-full text-sm transition-all hover:shadow-none"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-[rgba(42,37,33,0.13)] text-[#2a2521] hover:text-[#2a2521] disabled:opacity-40 text-sm transition-colors"
                >
                  Previous
                </button>
                <span className="text-[#2a2521] text-sm">
                  Page {page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === pagination.totalPages}
                  className="px-4 py-2 rounded-lg border border-[rgba(42,37,33,0.13)] text-[#2a2521] hover:text-[#2a2521] disabled:opacity-40 text-sm transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}