"use client";

import { useState, useEffect } from "react";
import { Loader2, Warehouse, AlertTriangle, Save, X } from "lucide-react";

interface VariantRow {
  variantId: string;
  productId: string;
  productName: string;
  sku: string | null;
  stock: number;
  price: number | null;
  options: { value: string }[];
}

export default function InventoryPage() {
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");

  useEffect(() => {
    fetchInventory();
  }, []);

  async function fetchInventory() {
    setIsLoading(true);
    const res = await fetch("/api/admin/products?limit=100");
    const data = await res.json();

    if (data.success) {
      const rows: VariantRow[] = [];
      for (const product of data.data) {
        if (product.variants.length === 0) {
          rows.push({
            variantId: product.id,
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            stock: 0,
            price: product.regularPrice,
            options: [],
          });
        } else {
          for (const variant of product.variants) {
            rows.push({
              variantId: variant.id,
              productId: product.id,
              productName: product.name,
              sku: variant.sku || product.sku,
              stock: variant.stock,
              price: variant.price || product.regularPrice,
              options: variant.options || [],
            });
          }
        }
      }
      setVariants(rows);
    }
    setIsLoading(false);
  }

  async function saveStock(productId: string, variantId: string) {
    await fetch(`/api/admin/products/${productId}/variants/${variantId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: parseInt(editValue) }),
    });
    setEditingId(null);
    fetchInventory();
  }

  const filtered = variants.filter((v) => {
    if (filter === "low") return v.stock > 0 && v.stock <= 5;
    if (filter === "out") return v.stock === 0;
    return true;
  });

  const outCount = variants.filter((v) => v.stock === 0).length;
  const lowCount = variants.filter((v) => v.stock > 0 && v.stock <= 5).length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#2a2521]">Inventory</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Variants", value: variants.length, color: "text-[#2a2521]" },
          { label: "Low Stock", value: lowCount, color: "text-[#9c4a2f]" },
          { label: "Out of Stock", value: outCount, color: "text-red-700" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-xl p-4 text-center"
          >
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-[#2a2521] text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(["all", "low", "out"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? "bg-[#2a2521] text-[#f3ede3]"
                : "bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521]"
            }`}
          >
            {f === "all" ? "All" : f === "low" ? "Low Stock" : "Out of Stock"}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Warehouse className="w-12 h-12 text-[#2a2521] mx-auto mb-3" />
            <p className="text-[#2a2521]">No variants found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(42,37,33,0.14)]">
                <th className="text-left px-6 py-4 text-[#2a2521] text-sm font-medium">
                  Product
                </th>
                <th className="text-left px-6 py-4 text-[#2a2521] text-sm font-medium">
                  Variant
                </th>
                <th className="text-left px-6 py-4 text-[#2a2521] text-sm font-medium">
                  SKU
                </th>
                <th className="text-left px-6 py-4 text-[#2a2521] text-sm font-medium">
                  Stock
                </th>
                <th className="text-left px-6 py-4 text-[#2a2521] text-sm font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(42,37,33,0.12)]">
              {filtered.map((row) => (
                <tr
                  key={row.variantId}
                  className="hover:bg-[#fbf8f1]/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <p className="text-[#2a2521] text-sm font-medium">
                      {row.productName}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-[#2a2521] text-sm">
                    {row.options.length > 0
                      ? row.options.map((o) => o.value).join(" / ")
                      : "Default"}
                  </td>
                  <td className="px-6 py-4 text-[#2a2521] text-sm font-mono">
                    {row.sku || "—"}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === row.variantId ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="w-20 bg-[#f3ede3] border border-[#9c4a2f] rounded-lg px-2 py-1 text-[#2a2521] text-sm focus:outline-none"
                          autoFocus
                          min="0"
                        />
                        <button
                          onClick={() =>
                            saveStock(row.productId, row.variantId)
                          }
                          className="text-[#9c4a2f] hover:text-[#9c4a2f] p-1"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-[#2a2521] hover:text-[#2a2521] p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(row.variantId);
                          setEditValue(row.stock.toString());
                        }}
                        className="text-[#2a2521] hover:text-[#9c4a2f] text-sm font-medium transition-colors"
                        title="Click to edit"
                      >
                        {row.stock}
                      </button>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {row.stock === 0 ? (
                      <span className="flex items-center gap-1 text-xs bg-red-500/10 text-red-700 px-2 py-0.5 rounded-full w-fit">
                        Out of Stock
                      </span>
                    ) : row.stock <= 5 ? (
                      <span className="flex items-center gap-1 text-xs bg-[#9c4a2f]/10 text-[#9c4a2f] px-2 py-0.5 rounded-full w-fit">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </span>
                    ) : (
                      <span className="text-xs bg-[#9c4a2f]/10 text-[#9c4a2f] px-2 py-0.5 rounded-full w-fit">
                        In Stock
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </div>
  );
}