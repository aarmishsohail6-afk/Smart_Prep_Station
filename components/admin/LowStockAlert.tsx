"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Loader2, AlertTriangle } from "lucide-react";

interface Variant {
  id: string;
  sku?: string;
  stock: number;
  product: { id: string; name: string; slug: string };
}

export default function LowStockAlert() {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics/low-stock")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setVariants(json.data);
        setIsLoading(false);
      });
  }, []);

  if (!isLoading && variants.length === 0) return null;

  return (
    <div className="bg-[#fbf8f1] border border-[#2a2521]/20 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-4 h-4 text-[#2a2521]" />
        <h2 className="text-[#2a2521] font-bold">Low Stock Alert</h2>
      </div>

      {isLoading ? (
        <div className="h-32 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-[#9c4a2f] animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {variants.map((v) => (
            <div
              key={v.id}
              className="flex items-center justify-between p-2.5 bg-[#fbf8f1]/50 rounded-lg"
            >
              <div>
                <p className="text-[#2a2521] text-sm">{v.product.name}</p>
                {v.sku && <p className="text-[#2a2521] text-xs">{v.sku}</p>}
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    v.stock === 0
                      ? "bg-red-500/10 text-red-700"
                      : "bg-[#2a2521]/10 text-[#2a2521]"
                  }`}
                >
                  {v.stock} left
                </span>
                <Link
                  href="/admin/inventory"
                  className="text-[#9c4a2f] hover:text-[#453d36] text-xs font-medium transition-colors"
                >
                  Restock
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}