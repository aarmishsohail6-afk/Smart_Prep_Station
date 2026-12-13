import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  unitPrice: number;
  quantity: number;
  image: string;
  /**
   * Human-readable variant label, e.g. "Red / XL".
   * Always prefer this over variantId for display purposes.
   * Populated at addItem time by the caller, and re-hydrated
   * from the server on syncToDb.
   */
  variant?: string;
  stock?: number;
}

interface CartStore {
  items: CartItem[];
  buyNowItem: CartItem | null;
  setBuyNowItem: (item: CartItem | null) => void;
  isSynced: boolean;
  lastAddedId: string | null;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalPriceItems: () => number;
  total: () => number;
  getsubtotal: () => number;
  getItemCount: () => number;
  syncToDb: () => Promise<void>;
  clearLastAdded: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      buyNowItem: null,
      setBuyNowItem: (item) => set({ buyNowItem: item }),
      isSynced: false,
      lastAddedId: null,

      addItem: (item) => {
        const existing = get().items.find(
          (i) =>
            i.productId === item.productId && i.variantId === item.variantId
        );
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === existing.id
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
            lastAddedId: existing.id,
          });
        } else {
          set({ items: [...get().items, item], lastAddedId: item.id });
        }

        try {
          const { useUIStore } = require("@/store/ui");
          useUIStore.getState().addToast({
            type: "success",
            // one line, e.g. "Physics Notes is in your bag"
            title: `${item.name} is in your bag`,
          });
        } catch {
          // silent fail if store not available
        }
      },

      removeItem: (id) =>
        set({ items: get().items.filter((i) => i.id !== id) }),

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i.id !== id) });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.id === id ? { ...i, quantity } : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),
      totalPriceItems: () =>
        get().items.reduce((acc, i) => acc + i.quantity, 0),
      total: () =>
        get().items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0),
      getsubtotal: () =>
        get().items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0),
      getItemCount: () =>
        get().items.reduce((acc, i) => acc + i.quantity, 0),
      clearLastAdded: () => set({ lastAddedId: null }),

      syncToDb: async () => {
        const items = get().items;
        if (items.length === 0 || get().isSynced) return;

        try {
          const res = await fetch("/api/cart/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: items.map((i) => ({
                productId: i.productId,
                variantId: i.variantId,
                quantity: i.quantity,
              })),
            }),
          });

          if (res.ok) {
            const data = await res.json();
            const merged: CartItem[] = data.data.map((dbItem: any) => ({
              id: dbItem.id,
              productId: dbItem.productId,
              variantId: dbItem.variantId ?? undefined,
              name: dbItem.product.name,
              unitPrice:
                dbItem.variant?.price ??
                dbItem.product.salePrice ??
                dbItem.product.regularPrice,
              quantity: dbItem.quantity,
              image: dbItem.product.media[0]?.url ?? "",
              // Re-hydrate the human-readable variant label from the DB response.
              // Never expose variantId in the UI — always use this string instead.
              variant: dbItem.variant?.options
                ?.map((o: any) => o.value)
                .join(" / ") ?? undefined,
            }));
            // Keep anything the server couldn't store, so it doesn't vanish from the bag.
            const skipped: string[] = data.skipped ?? [];
            const localOnly = items.filter((i) => skipped.includes(i.productId));
            set({ items: [...merged, ...localOnly], isSynced: true });
          }
        } catch (err) {
          console.error("Cart sync error:", err);
        }
      },
    }),
    { name: "SmartPrep Station-cart" }
  )
);
