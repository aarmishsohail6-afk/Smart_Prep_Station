"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  FolderTree,
  Loader2,
  ChevronRight,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  parent: { id: string; name: string } | null;
  children: { id: string; name: string }[];
  _count: { products: number };
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    if (data.success) setCategories(data.data);
    setIsLoading(false);
  }

  async function deleteCategory(id: string) {
    if (!confirm("Deactivate this category?")) return;
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    fetchCategories();
  }

  // Build tree view
  const roots = categories.filter((c) => !c.parent);
  const children = categories.filter((c) => c.parent);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#C9C6D6]">Categories</h1>
        <Link
          href="/admin/categories/new"
          className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2 px-4 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Category
        </Link>
      </div>

      <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full">
          <thead>
            <tr className="border-b border-[rgba(201,198,214,0.14)]">
              <th className="text-left px-6 py-4 text-[#C9C6D6] text-sm font-medium">
                Name
              </th>
              <th className="text-left px-6 py-4 text-[#C9C6D6] text-sm font-medium">
                Slug
              </th>
              <th className="text-left px-6 py-4 text-[#C9C6D6] text-sm font-medium">
                Parent
              </th>
              <th className="text-left px-6 py-4 text-[#C9C6D6] text-sm font-medium">
                Products
              </th>
              <th className="text-left px-6 py-4 text-[#C9C6D6] text-sm font-medium">
                Status
              </th>
              <th className="text-right px-6 py-4 text-[#C9C6D6] text-sm font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(201,198,214,0.12)]">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12">
                  <FolderTree className="w-12 h-12 text-[#C9C6D6] mx-auto mb-3" />
                  <p className="text-[#C9C6D6]">No categories yet.</p>
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#1D2244]/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {cat.parent && (
                        <ChevronRight className="w-3 h-3 text-[#C9C6D6] shrink-0" />
                      )}
                      <span className="text-[#C9C6D6] font-medium">{cat.name}</span>
                      {cat.children.length > 0 && (
                        <span className="text-xs text-[#C9C6D6]">
                          ({cat.children.length} sub)
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[#C9C6D6] text-sm">
                    {cat.slug}
                  </td>
                  <td className="px-6 py-4 text-[#C9C6D6] text-sm">
                    {cat.parent?.name || "—"}
                  </td>
                  <td className="px-6 py-4 text-[#C9C6D6] text-sm">
                    {cat._count.products}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        cat.isActive
                          ? "bg-[#C8FF1F]/10 text-[#C8FF1F]"
                          : "bg-red-400/10 text-red-400"
                      }`}
                    >
                      {cat.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/categories/${cat.id}/edit`}
                        className="text-[#C9C6D6] hover:text-[#C9C6D6] p-1.5 rounded-lg hover:bg-[#101329] transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="text-[#C9C6D6] hover:text-red-400 p-1.5 rounded-lg hover:bg-[#101329] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}