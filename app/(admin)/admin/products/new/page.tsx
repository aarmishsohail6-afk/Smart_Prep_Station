"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useProductFormStore } from "@/store/productForm";
import BasicInfoTab from "@/components/admin/product-tabs/BasicInfoTab";
import PricingTab from "@/components/admin/product-tabs/PricingTab";
import MediaTab from "@/components/admin/product-tabs/MediaTab";
import VariantsTab from "@/components/admin/product-tabs/VariantsTab";
import SeoTab from "@/components/admin/product-tabs/SeoTab";
import SettingsTab from "@/components/admin/product-tabs/SettingsTab";
import { Loader2, Save, Eye } from "lucide-react";

const tabs = [
  { label: "Basic Info", id: 0 },
  { label: "Pricing", id: 1 },
  { label: "Media", id: 2 },
  { label: "Variants", id: 3 },
  { label: "SEO", id: 4 },
  { label: "Settings", id: 5 },
];

export default function NewProductPage() {
  const router = useRouter();
  const { data, activeTab, setTab, reset } = useProductFormStore();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function saveProduct(publish: boolean) {
    if (!data.name) {
      setError("Product name is required.");
      setTab(0);
      return;
    }
    if (!data.regularPrice) {
      setError("Regular price is required.");
      setTab(1);
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      // Step 1: Create product
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          slug: data.seoSlug || data.name?.toLowerCase().replace(/\s+/g, "-"),
          description: data.description,
          shortDescription: data.shortDescription,
          sku: data.sku,
          brandName: data.brandName,
          categoryId: data.categoryId || undefined,
          regularPrice: data.regularPrice,
          salePrice: data.salePrice,
          costPrice: data.costPrice,
          tags: data.tags || [],
          metaTitle: data.metaTitle,
          metaDescription: data.metaDescription,
          seoSlug: data.seoSlug,
          isActive: publish ? data.isActive : false,
          isFeatured: data.isFeatured ?? false,
          isBundleDeal: data.isBundleDeal ?? false,
          stock: data.stock || 0, // ✅

        }),
      });

      const result = await res.json();
      if (!res.ok) {
        setError(result.error || "Failed to create product.");
        return;
      }

      const productId = result.data.id;

      // Step 2: Upload media
      if (data.mediaFiles && data.mediaFiles.length > 0) {
        for (let i = 0; i < data.mediaFiles.length; i++) {
          const formData = new FormData();
          formData.append("file", data.mediaFiles[i]);
          formData.append("isMain", i === 0 ? "true" : "false");
          await fetch(`/api/admin/products/${productId}/media`, {
            method: "POST",
            body: formData,
          });
        }
      }

      // Step 3: Create variant groups
      if (data.variantGroups && data.variantGroups.length > 0) {
        for (const group of data.variantGroups) {
          await fetch(`/api/admin/products/${productId}/variants`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(group),
          });
        }
      }

      reset();
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#C9C6D6]">New Product</h1>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTab(tab.id)}
            className={`flex-1 min-w-fit px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-[#C8FF1F] text-[#161A35]"
                : "text-[#C9C6D6] hover:text-[#C9C6D6]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6">
        {activeTab === 0 && <BasicInfoTab />}
        {activeTab === 1 && <PricingTab />}
        {activeTab === 2 && <MediaTab />}
        {activeTab === 3 && <VariantsTab />}
        {activeTab === 4 && <SeoTab />}
        {activeTab === 5 && <SettingsTab />}
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky bottom-0 -mx-5 px-5 md:-mx-6 md:px-6 bg-[#161A35]/90 backdrop-blur-md border-t border-[rgba(201,198,214,0.14)] py-4 flex items-center justify-between gap-4 z-10">
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="text-[#C9C6D6] hover:text-[#C9C6D6] text-sm transition-colors"
        >
          ← Back to Products
        </button>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => saveProduct(false)}
            disabled={isSaving}
            className="flex items-center gap-2 border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] font-medium py-2.5 px-5 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => saveProduct(true)}
            disabled={isSaving}
            className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-2.5 px-5 rounded-lg text-sm transition-colors"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
            Publish Product
          </button>
        </div>
      </div>
    </div>
  );
}