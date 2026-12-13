import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AdminUiStore {
  isSidebarCollapsed: boolean;
  isMobileSidebarOpen: boolean;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  closeMobileSidebar: () => void;
}

export const useAdminUiStore = create<AdminUiStore>()(
  persist(
    (set, get) => ({
      isSidebarCollapsed: false,
      isMobileSidebarOpen: false,
      toggleSidebar: () => set({ isSidebarCollapsed: !get().isSidebarCollapsed }),
      toggleMobileSidebar: () => set({ isMobileSidebarOpen: !get().isMobileSidebarOpen }),
      closeMobileSidebar: () => set({ isMobileSidebarOpen: false }),
    }),
    { name: "SmartPrep Station-admin-ui" }
  )
);
