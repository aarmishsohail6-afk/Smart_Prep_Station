"use client";

import { useProductFormStore } from "@/store/productForm";
import { calculateDiscount } from "@/lib/utils";

export default function PricingTab() {
  const { data, setData } = useProductFormStore();

  const discount =
    data.regularPrice && data.salePrice
      ? calculateDiscount(data.regularPrice, data.salePrice)
      : 0;

  return (
    <div className="space-y-5">
      {/* Regular price */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          Regular price (PKR) <span className="text-red-400">*</span>
        </label>
        <input
          type="number"
          value={data.regularPrice || ""}
          onChange={(e) => setData({ regularPrice: parseFloat(e.target.value) })}
          placeholder="0"
          min="0"
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
        />
      </div>

      {/* Sale price */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          Sale price (PKR)
          {discount > 0 && (
            <span className="ml-2 text-[#C8FF1F] text-xs font-normal">
              {discount}% discount
            </span>
          )}
        </label>
        <input
          type="number"
          value={data.salePrice || ""}
          onChange={(e) =>
            setData({
              salePrice: e.target.value ? parseFloat(e.target.value) : undefined,
            })
          }
          placeholder="Leave empty for no sale"
          min="0"
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
        />
      </div>

      {/* Cost price */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
          Cost price (PKR)
          <span className="ml-2 text-[#C9C6D6] text-xs font-normal">
            Admin only — not shown to customers
          </span>
        </label>
        <input
          type="number"
          value={data.costPrice || ""}
          onChange={(e) =>
            setData({
              costPrice: e.target.value ? parseFloat(e.target.value) : undefined,
            })
          }
          placeholder="Your cost for this product"
          min="0"
          className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
        />
      </div>

      {/* Profit Margin */}
      {data.regularPrice && data.costPrice && (
        <div className="p-4 bg-[#1D2244] rounded-xl border border-[rgba(201,198,214,0.14)]">
          <p className="text-[#C9C6D6] text-sm mb-1">Profit Margin</p>
          <p className="text-2xl font-bold text-[#C8FF1F]">
            PKR{" "}
            {(
              (data.salePrice || data.regularPrice) - data.costPrice
            ).toLocaleString()}
          </p>
          <p className="text-[#C9C6D6] text-xs mt-1">
            {Math.round(
              (((data.salePrice || data.regularPrice) - data.costPrice) /
                (data.salePrice || data.regularPrice)) *
                100
            )}
            % margin
          </p>
        </div>
      )}
    </div>
  );
}