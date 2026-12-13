"use client";

import { useProductFormStore } from "@/store/productForm";
import { Eye, EyeOff, Star } from "lucide-react";

export default function SettingsTab() {
  const { data, setData } = useProductFormStore();

  return (
    <div className="space-y-5">
      {/* Active Toggle */}
      <div className="flex items-center justify-between p-4 bg-[#1D2244] rounded-xl border border-[rgba(201,198,214,0.14)]">
        <div className="flex items-center gap-3">
          {data.isActive ? (
            <Eye className="w-5 h-5 text-[#C8FF1F]" />
          ) : (
            <EyeOff className="w-5 h-5 text-[#C9C6D6]" />
          )}
          <div>
            <p className="text-[#C9C6D6] font-medium">Product Status</p>
            <p className="text-[#C9C6D6] text-sm">
              {data.isActive
                ? "Visible to customers"
                : "Hidden from customers"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setData({ isActive: !data.isActive })}
          className={`relative w-12 h-6 rounded-full transition-colors ${
            data.isActive ? "bg-[#C8FF1F]" : "bg-[rgba(255,255,255,0.1)]"
          }`}
        >
          <div
            className={`absolute top-1 w-4 h-4 bg-[#1D2244] rounded-full transition-transform ${
              data.isActive ? "translate-x-7" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* Featured Toggle */}
      <div className="flex items-center justify-between p-4 bg-[#1D2244] rounded-xl border border-[rgba(201,198,214,0.14)]">
        <div className="flex items-center gap-3">
          <Star
            className={`w-5 h-5 ${data.isFeatured ? "text-[#C8FF1F]" : "text-[#C9C6D6]"}`}
          />
          <div>
            <p className="text-[#C9C6D6] font-medium">Featured Product</p>
            <p className="text-[#C9C6D6] text-sm">
              {data.isFeatured
                ? "Shown in featured sections"
                : "Not featured"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setData({ isFeatured: !data.isFeatured })}
          className={`relative w-12 h-6 rounded-full transition-colors ${
            data.isFeatured ? "bg-[#C8FF1F]" : "bg-[rgba(255,255,255,0.1)]"
          }`}
        >
          <div
            className={`absolute top-1 w-4 h-4 bg-[#1D2244] rounded-full transition-transform ${
              data.isFeatured ? "translate-x-7" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* Bundle Deal Toggle */}
      <div className="flex items-center justify-between p-4 bg-[#1D2244] rounded-xl border border-[rgba(201,198,214,0.14)]">
        <div className="flex items-center gap-3">
          <Star
            className={`w-5 h-5 ${data.isBundleDeal ? "text-[#C9C6D6]" : "text-[#C9C6D6]"}`}
          />
          <div>
            <p className="text-[#C9C6D6] font-medium">Bundle Deal</p>
            <p className="text-[#C9C6D6] text-sm">
              {data.isBundleDeal
                ? "Shown in Bundle Deals section"
                : "Not a bundle deal"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setData({ isBundleDeal: !data.isBundleDeal })}
          className={`relative w-12 h-6 rounded-full transition-colors ${
            data.isBundleDeal ? "bg-[#C9C6D6]" : "bg-[rgba(255,255,255,0.1)]"
          }`}
        >
          <div
            className={`absolute top-1 w-4 h-4 bg-[#1D2244] rounded-full transition-transform ${
              data.isBundleDeal ? "translate-x-7" : "translate-x-1"
            }`}
          />
        </button>
      </div>
    </div>
  );
}