"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  Package,
  Loader2,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";

interface Product {
  id: string;
  name: string;
  sku: string | null;
  regularPrice: number;
  salePrice: number | null;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  category: { id: string; name: string } | null;
  media: { url: string }[];
  variants: { stock: number; price: number | null }[];
  _count: { reviews: number };
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

type SortField = "name" | "regularPrice" | "createdAt";
type SortOrder = "asc" | "desc";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [stockValue, setStockValue] = useState("");

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setCategories(data.data);
      });
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "20",
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(categoryFilter && { category: categoryFilter }),
      ...(statusFilter && { status: statusFilter }),
      ...(stockFilter && { stock: stockFilter }),
    });

    const res = await fetch(`/api/admin/products?${params}`);
    const data = await res.json();

    if (data.success) {
      setProducts(data.data);
      setPagination(data.pagination);
    }
    setIsLoading(false);
  }, [page, debouncedSearch, categoryFilter, statusFilter, stockFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function getTotalStock(variants: { stock: number }[]) {
    if (variants.length === 0) return 0;
    return variants.reduce((sum, v) => sum + v.stock, 0);
  }

  function isLowStock(variants: { stock: number }[]) {
    return variants.some((v) => v.stock > 0 && v.stock <= 5);
  }

  function isOutOfStock(variants: { stock: number }[]) {
    if (variants.length === 0) return false;
    return variants.every((v) => v.stock === 0);
  }

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  }

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field)
      return <ChevronDown className="w-3 h-3 text-[#C9C6D6]" />;
    return sortOrder === "asc" ? (
      <ChevronUp className="w-3 h-3 text-[#C8FF1F]" />
    ) : (
      <ChevronDown className="w-3 h-3 text-[#C8FF1F]" />
    );
  }

  function toggleSelect(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    setSelected(
      selected.length === products.length ? [] : products.map((p) => p.id)
    );
  }

  async function bulkAction(action: "activate" | "deactivate" | "delete") {
    if (selected.length === 0) return;
    if (
      !confirm(
        `${action === "delete" ? "Delete" : action === "activate" ? "Activate" : "Deactivate"} ${selected.length} products?`
      )
    )
      return;

    await Promise.all(
      selected.map((id) =>
        fetch(`/api/admin/products/${id}`, {
          method: action === "delete" ? "DELETE" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            isActive: action === "activate",
          }),
        })
      )
    );

    setSelected([]);
    fetchProducts();
  }

  async function deleteProduct(id: string) {
    if (!confirm("Deactivate this product?")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    fetchProducts();
  }

  async function saveStock(productId: string, variantId: string) {
    await fetch(`/api/admin/products/${productId}/variants/${variantId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: parseInt(stockValue) }),
    });
    setEditingStock(null);
    fetchProducts();
  }

  const sortedProducts = [...products].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];
    if (sortField === "createdAt") {
      aVal = new Date(aVal).getTime();
      bVal = new Date(bVal).getTime();
    }
    return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#C9C6D6]">Products</h1>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2 px-4 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Product
        </Link>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C9C6D6]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg pl-10 pr-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors text-sm"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 border rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            showFilters
              ? "border-[#C8FF1F] text-[#C8FF1F]"
              : "border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6]"
          }`}
        >
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#C9C6D6] mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#C9C6D6] mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#C9C6D6] mb-1">Stock</label>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
            >
              <option value="">All Stock</option>
              <option value="low">Low Stock (≤5)</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>
      )}

      {/* Bulk Actions */}
      {selected.length > 0 && (
        <div className="bg-[#1D2244] border border-[#C8FF1F]/30 rounded-xl px-4 py-3 flex items-center gap-4">
          <span className="text-[#C8FF1F] text-sm font-medium">
            {selected.length} selected
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => bulkAction("activate")}
              className="text-xs bg-[#C8FF1F]/10 text-[#C8FF1F] hover:bg-[#C8FF1F]/10 px-3 py-1.5 rounded-lg transition-colors"
            >
              Activate
            </button>
            <button
              onClick={() => bulkAction("deactivate")}
              className="text-xs bg-[#101329] text-[#C9C6D6] hover:bg-[rgba(255,255,255,0.1)] px-3 py-1.5 rounded-lg transition-colors"
            >
              Deactivate
            </button>
            <button
              onClick={() => bulkAction("delete")}
              className="text-xs bg-red-500/10 text-red-400 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-colors"
            >
              Delete
            </button>
          </div>
          <button
            onClick={() => setSelected([])}
            className="text-[#C9C6D6] hover:text-[#C9C6D6] text-xs ml-auto"
          >
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-12 h-12 text-[#C9C6D6] mx-auto mb-3" />
            <p className="text-[#C9C6D6]">No products found.</p>
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-2 mt-4 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2 px-4 rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Add First Product
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(201,198,214,0.14)]">
                  <th className="px-4 py-4 w-10">
                    <input
                      type="checkbox"
                      checked={selected.length === products.length}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#1D2244] text-[#C8FF1F]"
                    />
                  </th>
                  <th className="text-left px-4 py-4 text-[#C9C6D6] text-sm font-medium w-16">
                    Image
                  </th>
                  <th
                    className="text-left px-4 py-4 text-[#C9C6D6] text-sm font-medium cursor-pointer hover:text-[#C9C6D6]"
                    onClick={() => handleSort("name")}
                  >
                    <div className="flex items-center gap-1">
                      Name <SortIcon field="name" />
                    </div>
                  </th>
                  <th className="text-left px-4 py-4 text-[#C9C6D6] text-sm font-medium">
                    SKU
                  </th>
                  <th className="text-left px-4 py-4 text-[#C9C6D6] text-sm font-medium">
                    Category
                  </th>
                  <th
                    className="text-left px-4 py-4 text-[#C9C6D6] text-sm font-medium cursor-pointer hover:text-[#C9C6D6]"
                    onClick={() => handleSort("regularPrice")}
                  >
                    <div className="flex items-center gap-1">
                      price <SortIcon field="regularPrice" />
                    </div>
                  </th>
                  <th className="text-left px-4 py-4 text-[#C9C6D6] text-sm font-medium">
                    Stock
                  </th>
                  <th className="text-left px-4 py-4 text-[#C9C6D6] text-sm font-medium">
                    Status
                  </th>
                  <th className="text-right px-4 py-4 text-[#C9C6D6] text-sm font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(201,198,214,0.12)]">
                {sortedProducts.map((product) => {
                  const totalStock = getTotalStock(product.variants);
                  const lowStock = isLowStock(product.variants);
                  const outOfStock = isOutOfStock(product.variants);

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-[#1D2244]/50 transition-colors"
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={selected.includes(product.id)}
                          onChange={() => toggleSelect(product.id)}
                          className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#1D2244] text-[#C8FF1F]"
                        />
                      </td>

                      {/* Image */}
                      <td className="px-4 py-4">
                        <div className="w-12 h-12 bg-[#1D2244] rounded-lg overflow-hidden border border-[rgba(201,198,214,0.14)]">
                          {product.media[0] ? (
                            <img
                              src={product.media[0].url}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-5 h-5 text-[#C9C6D6]" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Name */}
                      <td className="px-4 py-4">
                        <p className="text-[#C9C6D6] font-medium text-sm">
                          {product.name}
                        </p>
                        {product.isFeatured && (
                          <span className="text-xs text-[#C8FF1F]">
                            ★ Featured
                          </span>
                        )}
                      </td>

                      {/* SKU */}
                      <td className="px-4 py-4 text-[#C9C6D6] text-sm">
                        {product.sku || "—"}
                      </td>

                      {/* Category */}
                      <td className="px-4 py-4 text-[#C9C6D6] text-sm">
                        {product.category?.name || "—"}
                      </td>

                      {/* price */}
                      <td className="px-4 py-4">
                        <p className="text-[#C9C6D6] text-sm font-medium">
                          {formatPrice(product.salePrice || product.regularPrice)}
                        </p>
                        {product.salePrice && (
                          <p className="text-[#C9C6D6] text-xs line-through">
                            {formatPrice(product.regularPrice)}
                          </p>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5">
                          {outOfStock ? (
                            <span className="text-xs bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full">
                              Out of Stock
                            </span>
                          ) : lowStock ? (
                            <span className="flex items-center gap-1 text-xs bg-[#C8FF1F]/10 text-[#C8FF1F] px-2 py-0.5 rounded-full">
                              <AlertTriangle className="w-3 h-3" />
                              Low ({totalStock})
                            </span>
                          ) : (
                            <span className="text-sm text-[#C9C6D6]">
                              {totalStock}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            product.isActive
                              ? "bg-[#C8FF1F]/10 text-[#C8FF1F]"
                              : "bg-[#101329] text-[#C9C6D6]"
                          }`}
                        >
                          {product.isActive ? "Active" : "Draft"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="text-[#C9C6D6] hover:text-[#C9C6D6] p-1.5 rounded-lg hover:bg-[#101329] transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="text-[#C9C6D6] hover:text-red-400 p-1.5 rounded-lg hover:bg-[#101329] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="border-t border-[rgba(201,198,214,0.14)] px-6 py-4 flex items-center justify-between">
            <p className="text-[#C9C6D6] text-sm">
              Showing {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
              of {pagination.total}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pagination.totalPages}
                className="px-3 py-1.5 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}