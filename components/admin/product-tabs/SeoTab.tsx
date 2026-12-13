"use client";

import { useProductFormStore } from "@/store/productForm";

export default function SeoTab() {
  const { data, setData } = useProductFormStore();

  const titleLength = data.metaTitle?.length || 0;
  const descLength = data.metaDescription?.length || 0;

  return (
    <div className="space-y-5">
      {/* SEO Preview */}
      <div className="p-4 bg-[#1D2244] rounded-xl border border-[rgba(201,198,214,0.14)]">
        <p className="text-[#C9C6D6] text-xs mb-3 uppercase tracking-wider">
          Search Preview
        </p>
        <p className="text-[#C9C6D6] text-lg font-medium truncate">
          {data.metaTitle || data.name || "Product Title"}
        </p>
        <p className="text-[#C8FF1F] text-sm">
          {`${process.env.NEXT_PUBLIC_SITE_URL || "https://SmartPrep Station.com"}/products/${data.seoSlug || "product-slug"}`}
        </p>
        <p className="text-[#C9C6D6] text-sm mt-1 line-clamp-2">
          {data.metaDescription ||
            data.shortDescription ||
            "Product description will appear here..."}
        </p>
      </div>

      {/* SEO Slug */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          SEO Slug
        </label>
        <input
          value={data.seoSlug || ""}
          onChange={(e) => setData({ seoSlug: e.target.value })}
          placeholder="product-url-slug"
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors font-mono text-sm"
        />
      </div>

      {/* Meta Title */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-[#C9C6D6]">
            Meta Title
          </label>
          <span
            className={`text-xs ${titleLength > 60 ? "text-red-400" : "text-[#C9C6D6]"}`}
          >
            {titleLength}/60
          </span>
        </div>
        <input
          value={data.metaTitle || ""}
          onChange={(e) => setData({ metaTitle: e.target.value })}
          placeholder="SEO title (50-60 characters ideal)"
          maxLength={80}
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
        />
      </div>

      {/* Meta Description */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-[#C9C6D6]">
            Meta Description
          </label>
          <span
            className={`text-xs ${descLength > 160 ? "text-red-400" : "text-[#C9C6D6]"}`}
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
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors resize-none"
        />
      </div>
    </div>
  );
}