"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useProductFormStore } from "@/store/productForm";
import BasicInfoTab from "@/components/admin/product-tabs/BasicInfoTab";
import PricingTab from "@/components/admin/product-tabs/PricingTab";
import MediaTab from "@/components/admin/product-tabs/MediaTab";
import VariantsTab from "@/components/admin/product-tabs/VariantsTab";
import SeoTab from "@/components/admin/product-tabs/SeoTab";
import SettingsTab from "@/components/admin/product-tabs/SettingsTab";
import { Loader2, Save, ArrowLeft } from "lucide-react";

const tabs = [
  { label: "Basic Info", id: 0 },
  { label: "Pricing", id: 1 },
  { label: "Media", id: 2 },
  { label: "Variants", id: 3 },
  { label: "SEO", id: 4 },
  { label: "Settings", id: 5 },
];

export default function EditProductClient({ productId }: { productId: string }) {
  const router = useRouter();
  const { data, activeTab, setTab, setData, setEditMode, reset } =
    useProductFormStore();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  // Load product data on mount
  useEffect(() => {
    reset();
    setEditMode(productId);
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  async function loadProduct() {
    setIsLoading(true);
    setLoadError("");
    try {
      const res = await fetch(`/api/admin/products/${productId}`);
      const result = await res.json();
      if (!res.ok) {
        setLoadError(result.error || "Failed to load product.");
        return;
      }

      const p = result.data;

      // Map existing variant groups — include option ids and any existing imageUrl
      const variantGroups = (p.variantGroups || []).map((group: any) => ({
        id: group.id,
        name: group.name,
        type: group.type,
        options: (group.options || []).map((opt: any) => ({
          id: opt.id,
          value: opt.value,
          colorHex: opt.colorHex,
          imageUrl: opt.imageUrl || undefined,
          imageMediaId: opt.imageMediaId || undefined,
        })),
      }));

      // Map existing tags — handle both string[] and {tag:{name}} formats
      let tags: string[] = [];
      if (Array.isArray(p.tags)) {
        tags = p.tags;
      } else if (Array.isArray(p.productTags)) {
        tags = p.productTags.map((pt: any) => pt.tag?.name || pt.name || "").filter(Boolean);
      }

      setData({
        name: p.name || "",
        shortDescription: p.shortDescription || "",
        description: p.description || "",
        sku: p.sku || "",
        brandName: p.brandName || "",
        categoryId: p.categoryId || "",
        tags,
        stock: p.variants?.[0]?.stock ?? 0,
        regularPrice: p.regularPrice,
        salePrice: p.salePrice ?? undefined,
        costPrice: p.costPrice ?? undefined,
        metaTitle: p.metaTitle || "",
        metaDescription: p.metaDescription || "",
        seoSlug: p.seoSlug || p.slug || "",
        isActive: p.isActive ?? true,
        isFeatured: p.isFeatured ?? false,
        isBundleDeal: p.isBundleDeal ?? false,
        existingMedia: (p.media || []).map((m: any) => ({
          id: m.id,
          url: m.url,
          publicId: m.publicId,
          type: m.type,
          alt: m.alt || p.name,
          sortOrder: m.sortOrder,
          isMain: m.isMain,
        })),
        removedMediaIds: [],
        mediaFiles: [],
        mediaPreviewUrls: [],
        variantGroups,
      });
    } catch (err) {
      setLoadError("Something went wrong loading this product.");
    } finally {
      setIsLoading(false);
    }
  }

  async function saveProduct() {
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
      // Step 1: Update core product fields
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PUT",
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
          isActive: data.isActive ?? true,
          isFeatured: data.isFeatured ?? false,
          isBundleDeal: data.isBundleDeal ?? false,
          stock: data.stock ?? 0,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        setError(result.error || "Failed to update product.");
        return;
      }

      // Step 2: Remove deleted media — one request per id using [mediaId] DELETE
      if (data.removedMediaIds && data.removedMediaIds.length > 0) {
        await Promise.all(
          data.removedMediaIds.map((mediaId) =>
            fetch(`/api/admin/products/${productId}/media/${mediaId}`, {
              method: "DELETE",
            })
          )
        );
      }

      // Step 3: Update main image — PATCH /media/[mediaId]
      const mainExisting = data.existingMedia?.find((m) => m.isMain);
      if (mainExisting) {
        await fetch(
          `/api/admin/products/${productId}/media/${mainExisting.id}`,
          { method: "PATCH" }
        );
      }

      // Step 4: Upload new media files
      if (data.mediaFiles && data.mediaFiles.length > 0) {
        for (let i = 0; i < data.mediaFiles.length; i++) {
          const formData = new FormData();
          formData.append("file", data.mediaFiles[i]);
          // Only set as main if no existing media and it's the first new file
          const noExistingMain = !data.existingMedia?.some((m) => m.isMain);
          formData.append("isMain", (i === 0 && noExistingMain) ? "true" : "false");
          await fetch(`/api/admin/products/${productId}/media`, {
            method: "POST",
            body: formData,
          });
        }
      }

      // Step 5: Sync variant groups
      // Delete removed groups (groups in DB but not in current form data)
      const currentGroupIds = (data.variantGroups || [])
        .filter((g) => g.id)
        .map((g) => g.id);

      // Get existing groups from the server to find which ones were removed
      const variantRes = await fetch(`/api/admin/products/${productId}/variants`);
      const variantData = await variantRes.json();
      const serverGroups: any[] = variantData.data?.variantGroups || [];

      for (const serverGroup of serverGroups) {
        if (!currentGroupIds.includes(serverGroup.id)) {
          await fetch(`/api/admin/products/${productId}/variants`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ groupId: serverGroup.id }),
          });
        }
      }

      // Upsert current groups
      for (const group of data.variantGroups || []) {
        if (group.id) {
          // Update existing group — type:"group" routes to VariantGroup logic
          await fetch(`/api/admin/products/${productId}/variants/${group.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "group",
              name: group.name,
              options: group.options.map((o) => ({
                id: o.id,
                value: o.value,
                colorHex: o.colorHex,
              })),
            }),
          });
        } else {
          // Create new group
          await fetch(`/api/admin/products/${productId}/variants`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: group.name,
              type: group.type,
              options: group.options.map((o) => ({
                value: o.value,
                colorHex: o.colorHex,
              })),
            }),
          });
        }
      }

      // Step 6: Upload variant images
      for (const group of data.variantGroups || []) {
        for (const opt of group.options) {
          if (opt.imageFile && opt.id) {
            const formData = new FormData();
            formData.append("file", opt.imageFile);
            formData.append("variantOptionId", opt.id);
            formData.append("isMain", "false");
            await fetch(`/api/admin/products/${productId}/media`, {
              method: "POST",
              body: formData,
            });
          }
        }
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
          <p className="text-[#C9C6D6] text-sm">Loading product...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-red-400">{loadError}</p>
        <button
          onClick={() => router.push("/admin/products")}
          className="text-[#C9C6D6] hover:text-[#C9C6D6] text-sm underline"
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#C9C6D6]">Edit Product</h1>
          <p className="text-[#C9C6D6] text-sm mt-0.5 truncate max-w-md">
            {data.name || "Untitled"}
          </p>
        </div>
      </div>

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
          className="flex items-center gap-1.5 text-[#C9C6D6] hover:text-[#C9C6D6] text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </button>
        <button
          type="button"
          onClick={saveProduct}
          disabled={isSaving}
          className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-2.5 px-6 rounded-lg text-sm transition-colors"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
