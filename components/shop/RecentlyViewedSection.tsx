"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import ProductRecommendationCarousel from "./ProductRecommendationCarousel";
import { Clock } from "lucide-react";

const STORAGE_KEY = "SmartPrep Station-recently-viewed";

export function saveToRecentlyViewed(productId: string) {
  try {
    const existing: string[] = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
    const updated = [
      productId,
      ...existing.filter((id) => id !== productId),
    ].slice(0, 8);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // silent fail
  }
}

export default function RecentlyViewedSection({
  excludeSlug,
}: {
  excludeSlug?: string;
}) {
  const { data: session } = useSession();
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    fetchRecentlyViewed();
  }, [session]);

  async function fetchRecentlyViewed() {
    try {
      let url = "/api/products/recently-viewed";

      if (!session?.user) {
        const ids: string[] = JSON.parse(
          localStorage.getItem(STORAGE_KEY) || "[]"
        );
        if (ids.length === 0) return;
        url += `?ids=${ids.join(",")}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        const filtered = excludeSlug
          ? data.data.filter((p: any) => p.slug !== excludeSlug)
          : data.data;
        setProducts(filtered.slice(0, 4));
      }
    } catch {
      // silent fail
    }
  }

  if (products.length === 0) return null;

  return (
    <div className="border-t border-[rgba(201,198,214,0.14)] mt-8 pt-8">
      <ProductRecommendationCarousel
        title="Recently Viewed"
        subtitle="Your history"
        products={products}
        accentColor="text-[#C9C6D6]"
      />
    </div>
  );
}