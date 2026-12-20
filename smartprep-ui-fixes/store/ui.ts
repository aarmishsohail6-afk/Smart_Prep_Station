import { create } from "zustand";
import { toast as sonnerToast } from "sonner";

interface ToastNotification {
  id: string;
  type: "success" | "info" | "warning" | "error";
  title: string;
  message?: string;
}

interface UIStore {
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  isAdminSidebarOpen: boolean;
  toggleAdminSidebar: () => void;
  closeAdminSidebar: () => void;
  isSearchOpen: boolean;
  toasts: ToastNotification[]; // Kept for backwards compatibility if referenced
  openCart: () => void;
  closeCart: () => void;
  toggleMobileMenu: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addToast: (toast: Omit<ToastNotification, "id">) => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  isCartOpen: false,
  isMobileMenuOpen: false,
  isAdminSidebarOpen: false,
  isSearchOpen: false,
  toasts: [],
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),
  toggleAdminSidebar: () => set((state) => ({ isAdminSidebarOpen: !state.isAdminSidebarOpen })),
  closeAdminSidebar: () => set({ isAdminSidebarOpen: false }),
  addToast: (toast) => {
    const sonnerFn =
      toast.type === "success"
        ? sonnerToast.success
        : toast.type === "error"
        ? sonnerToast.error
        : toast.type === "warning"
        ? sonnerToast.warning
        : sonnerToast.info;
        
    sonnerFn(toast.message ? `${toast.title}: ${toast.message}` : toast.title);
  },
  removeToast: () => {},
}));
