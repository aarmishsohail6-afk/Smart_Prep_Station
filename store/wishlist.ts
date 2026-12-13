import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
}

interface WishlistStore {
  items: WishlistItem[];
  addItem: (item: WishlistItem) => void;
  removeItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  mergeToDb: () => Promise<void>;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        if (!get().isInWishlist(item.productId)) {
          set({ items: [...get().items, item] });
        }
      },
      removeItem: (productId) =>
        set({ items: get().items.filter((i) => i.productId !== productId) }),
      isInWishlist: (productId) =>
        get().items.some((i) => i.productId === productId),
      clearWishlist: () => set({ items: [] }),
      mergeToDb: async () => {
        const items = get().items;
        console.log("mergeToDb called, items:", items);
        if (items.length === 0) {
          console.log("No items to merge");
          return;
        }

        for (const item of items) {
          try {
            const res = await fetch("/api/account/wishlist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productId: item.productId }),
            });
            const data = await res.json();
            console.log(`Merge result for ${item.productId}:`, res.status, data);
          } catch (err) {
            console.error("Merge error for item:", item.productId, err);
          }
        }

        set({ items: [] });
        console.log("Merge complete, local wishlist cleared");
      },
    }),
    { name: "SmartPrep Station-wishlist" }
  )
);
