import { create } from "zustand";

export interface VariantOption {
  id?: string;
  value: string;
  colorHex?: string;
  imageFile?: File;
  imagePreviewUrl?: string;
  imageUrl?: string; // existing uploaded URL (edit mode)
  imageMediaId?: string; // existing media record id (edit mode)
}

export interface VariantGroup {
  id?: string;
  name: string;
  type: string;
  options: VariantOption[];
}

export interface ExistingMedia {
  id: string;
  url: string;
  publicId: string;
  type: "IMAGE" | "VIDEO" | "MODEL_3D";
  alt: string;
  sortOrder: number;
  isMain: boolean;
}

export interface ProductFormData {
  // Basic
  name: string;
  shortDescription: string;
  description: string;
  sku: string;
  brandName: string;
  categoryId: string;
  tags: string[];
  stock: number;
  // Pricing
  regularPrice: number;
  salePrice?: number;
  costPrice?: number;
  // Media — new files to upload
  mediaFiles: File[];
  mediaPreviewUrls: string[];
  // Media — existing (edit mode)
  existingMedia: ExistingMedia[];
  removedMediaIds: string[];
  // Variants
  variantGroups: VariantGroup[];
  // SEO
  metaTitle: string;
  metaDescription: string;
  seoSlug: string;
  // Settings
  isActive: boolean;
  isFeatured: boolean;
  isBundleDeal: boolean;
}

interface ProductFormStore {
  data: Partial<ProductFormData>;
  activeTab: number;
  isEditMode: boolean;
  editProductId: string | null;
  setData: (data: Partial<ProductFormData>) => void;
  setTab: (tab: number) => void;
  setEditMode: (productId: string) => void;
  reset: () => void;
}

const defaultData: Partial<ProductFormData> = {
  isFeatured: false,
  isBundleDeal: false,
  isActive: true,
  tags: [],
  variantGroups: [],
  mediaFiles: [],
  mediaPreviewUrls: [],
  existingMedia: [],
  removedMediaIds: [],
  stock: 0,
};

export const useProductFormStore = create<ProductFormStore>((set) => ({
  data: { ...defaultData },
  activeTab: 0,
  isEditMode: false,
  editProductId: null,
  setData: (newData) =>
    set((state) => ({ data: { ...state.data, ...newData } })),
  setTab: (tab) => set({ activeTab: tab }),
  setEditMode: (productId) => set({ isEditMode: true, editProductId: productId }),
  reset: () =>
    set({
      data: { ...defaultData },
      activeTab: 0,
      isEditMode: false,
      editProductId: null,
    }),
}));
