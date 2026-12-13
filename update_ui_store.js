
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/store/ui.ts", "utf8");

if (!code.includes("isAdminSidebarOpen")) {
  code = code.replace(
    "isMobileMenuOpen: boolean;",
    "isMobileMenuOpen: boolean;\n  isAdminSidebarOpen: boolean;\n  toggleAdminSidebar: () => void;\n  closeAdminSidebar: () => void;"
  );
  
  code = code.replace(
    "isMobileMenuOpen: false,",
    "isMobileMenuOpen: false,\n  isAdminSidebarOpen: false,"
  );
  
  code = code.replace(
    "closeQuickView: () => set({ quickViewSlug: null }),",
    "closeQuickView: () => set({ quickViewSlug: null }),\n  toggleAdminSidebar: () => set((state) => ({ isAdminSidebarOpen: !state.isAdminSidebarOpen })),\n  closeAdminSidebar: () => set({ isAdminSidebarOpen: false }),"
  );
  
  fs.writeFileSync("c:/Users/sohail/Desktop/trendify/store/ui.ts", code);
}

