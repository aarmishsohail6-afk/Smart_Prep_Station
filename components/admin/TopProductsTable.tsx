"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Loader2, Trophy } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface TopProduct {
  productId: string;
  name: string;
  slug: string;
  image: string;
  unitsSold: number;
  revenue: number;
}

export default function TopProductsTable() {
  const [products, setProducts] = useState<TopProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics/top-products?limit=5&sortBy=revenue")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setProducts(json.data);
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-4 h-4 text-[#9c4a2f]" />
        <h2 className="text-[#2a2521] font-bold">Top Products</h2>
      </div>

      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-[#9c4a2f] animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <p className="text-[#2a2521] text-sm text-center py-8">No sales data yet</p>
      ) : (
        <div className="space-y-3">
          {products.map((p, i) => (
            <Link
              key={p.productId}
              href={p.slug ? `/products?open=${p.slug}` : "#"}
              target="_blank"
              className="flex items-center gap-3 hover:bg-[#fbf8f1]/50 p-2 rounded-lg transition-colors"
            >
              <span className="text-[#2a2521] text-xs font-bold w-4">{i + 1}</span>
              <div className="w-10 h-10 bg-[#fbf8f1] rounded-lg overflow-hidden shrink-0">
                {p.image && (
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[#2a2521] text-sm font-medium truncate">{p.name}</p>
                <p className="text-[#2a2521] text-xs">{p.unitsSold} sold</p>
              </div>
              <p className="text-[#9c4a2f] font-bold text-sm shrink-0">
                {formatPrice(p.revenue)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}