"use client";

import { useEffect } from "react";
import { useProductFormStore } from "@/store/productForm";
import { slugify } from "@/lib/utils";
import { useState } from "react";

interface Category {
  id: string;
  name: string;
  parent: { name: string } | null;
}

export default function BasicInfoTab() {
  const { data, setData } = useProductFormStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [tagInput, setTagInput] = useState("");
  const hasVariants = (data.variantGroups?.length || 0) > 0;

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setCategories(res.data);
      });
  }, []);

  function handleNameChange(name: string) {
    setData({ name, seoSlug: slugify(name), metaTitle: name });
  }

  function addTag(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (tag && !data.tags?.includes(tag)) {
        setData({ tags: [...(data.tags || []), tag] });
      }
      setTagInput("");
    }
  }

  function removeTag(tag: string) {
    setData({ tags: data.tags?.filter((t) => t !== tag) });
  }

  return (
    <div className="space-y-5">
      {/* Product Name */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          Product Name <span className="text-red-400">*</span>
        </label>
        <input
          value={data.name || ""}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="e.g. Toothpaste Squeezer Pro"
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
        />
      </div>

      {/* Short Description */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          Short Description
        </label>
        <input
          value={data.shortDescription || ""}
          onChange={(e) => setData({ shortDescription: e.target.value })}
          placeholder="One-line product summary"
          maxLength={160}
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
        />
      </div>

      {/* Full Description */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          Full Description
        </label>
        <textarea
          value={data.description || ""}
          onChange={(e) => setData({ description: e.target.value })}
          rows={6}
          placeholder="Detailed product description..."
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors resize-none"
        />
      </div>

      {/* SKU & Brand */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            SKU
          </label>
          <input
            value={data.sku || ""}
            onChange={(e) => setData({ sku: e.target.value })}
            placeholder="e.g. TRD-001"
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            Brand Name
          </label>
          <input
            value={data.brandName || ""}
            onChange={(e) => setData({ brandName: e.target.value })}
            placeholder="e.g. SPS"
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          Category
        </label>
        <select
          value={data.categoryId || ""}
          onChange={(e) => setData({ categoryId: e.target.value })}
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] focus:outline-none focus:border-[#C8FF1F] transition-colors"
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.parent ? `${cat.parent.name} → ` : ""}
              {cat.name}
            </option>
          ))}
        </select>
      </div>

        {/* Stock */}
        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            Stock Quantity <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            value={data.stock ?? 0}
            onChange={(e) => setData({ stock: parseInt(e.target.value) || 0 })}
            placeholder="e.g. 100"
            min={0}
            disabled={hasVariants}
            className={`w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors ${hasVariants ? 'opacity-50 cursor-not-allowed' : ''}`}
          />
          {hasVariants ? (
            <p className="text-[#C8FF1F] text-xs mt-1">Manage stock in the Variants tab</p>
          ) : (
            <p className="text-[#C9C6D6] text-xs mt-1">Set to 0 if out of stock</p>
          )}
        </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          Tags
        </label>
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 min-h-[48px] flex flex-wrap gap-2">
          {data.tags?.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-1 bg-[#C8FF1F]/10 text-[#C8FF1F] text-xs px-2 py-1 rounded-full"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="hover:text-red-400"
              >
                ×
              </button>
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={addTag}
            placeholder="Type tag and press Enter"
            className="bg-transparent text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none text-sm flex-1 min-w-[150px]"
          />
        </div>
        <p className="text-[#C9C6D6] text-xs mt-1">
          Press Enter or comma to add a tag
        </p>
      </div>
    </div>
  );
}