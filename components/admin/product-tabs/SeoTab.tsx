"use client";

import { useProductFormStore } from "@/store/productForm";

export default function SeoTab() {
  const { data, setData } = useProductFormStore();

  const titleLength = data.metaTitle?.length || 0;
  const descLength = data.metaDescription?.length || 0;

  return (
    <div className="space-y-5">
      {/* SEO Preview */}
      <div className="p-4 bg-[#fbf8f1] rounded-xl border border-[rgba(42,37,33,0.14)]">
        <p className="text-[#2a2521] text-xs mb-3 uppercase tracking-wider">
          Search Preview
        </p>
        <p className="text-[#2a2521] text-lg font-medium truncate">
          {data.metaTitle || data.name || "Product Title"}
        </p>
        <p className="text-[#9c4a2f] text-sm">
          {`${process.env.NEXT_PUBLIC_SITE_URL || "https://smartprepstation.store"}/products/${data.seoSlug || "product-slug"}`}
        </p>
        <p className="text-[#2a2521] text-sm mt-1 line-clamp-2">
          {data.metaDescription ||
            data.shortDescription ||
            "Product description will appear here..."}
        </p>
      </div>

      {/* SEO Slug */}
      <div>
        <label className="block text-sm font-medium text-[#2a2521] mb-1">
          SEO Slug
        </label>
        <input
          value={data.seoSlug || ""}
          onChange={(e) => setData({ seoSlug: e.target.value })}
          placeholder="product-url-slug"
          className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-3 text-[#2a2521] placeholder-[#7b7166]/50 focus:outline-none focus:border-[#9c4a2f] transition-colors font-mono text-sm"
        />
      </div>

      {/* Meta Title */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-[#2a2521]">
            Meta Title
          </label>
          <span
            className={`text-xs ${titleLength > 60 ? "text-red-700" : "text-[#2a2521]"}`}
          >
            {titleLength}/60
          </span>
        </div>
        <input
          value={data.metaTitle || ""}
          onChange={(e) => setData({ metaTitle: e.target.value })}
          placeholder="SEO title (50-60 characters ideal)"
          maxLength={80}
          className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-3 text-[#2a2521] placeholder-[#7b7166]/50 focus:outline-none focus:border-[#9c4a2f] transition-colors"
        />
      </div>

      {/* Meta Description */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-[#2a2521]">
            Meta Description
          </label>
          <span
            className={`text-xs ${descLength > 160 ? "text-red-700" : "text-[#2a2521]"}`}
          >
            {descLength}/160
          </span>
        </div>
        <textarea
          value={data.metaDescription || ""}
          onChange={(e) => setData({ metaDescription: e.target.value })}
          rows={3}
          placeholder="SEO description (150-160 characters ideal)"
          maxLength={200}
          className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-3 text-[#2a2521] placeholder-[#7b7166]/50 focus:outline-none focus:border-[#9c4a2f] transition-colors resize-none"
        />
      </div>
    </div>
  );
}