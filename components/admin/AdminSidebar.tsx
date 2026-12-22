"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAdminUiStore } from "@/store/adminUi";

import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Tag,
  BarChart3,
  Settings,
  MessageSquare,
  Mail,
  ChevronLeft,
  X,
  Activity,
  Send,
  Network,
  LayoutTemplate,
} from "lucide-react";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/landing", label: "Landing Page", icon: LayoutTemplate },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/affiliates", label: "Affiliates", icon: Network },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/newsletter", label: "Newsletter", icon: Send },
  { href: "/admin/abandoned-carts", label: "Abandoned Carts", icon: ShoppingCart },
  { href: "/admin/activity-log", label: "Activity Log", icon: Activity },
  { href: "/admin/emails/preview", label: "Email Templates", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { isSidebarCollapsed, toggleSidebar, isMobileSidebarOpen, closeMobileSidebar } =
    useAdminUiStore();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`bg-[#f3ede3] border-r border-[rgba(42,37,33,0.14)] shrink-0 hidden md:flex flex-col h-screen sticky top-0 transition-all duration-300 ${
          isSidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-[rgba(42,37,33,0.14)]">
          {!isSidebarCollapsed && (
            <img src="/images/logo.png" alt="Smart Prep Station" className="h-10 w-auto" />
          )}
          <button
            onClick={toggleSidebar}
            className="text-[#2a2521] hover:text-[#2a2521] transition-colors shrink-0"
          >
            <ChevronLeft
              className={`w-5 h-5 transition-transform duration-300 ${
                isSidebarCollapsed ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#ebe3d6]">
          {links.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                title={isSidebarCollapsed ? label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#9c4a2f]/10 text-[#9c4a2f]"
                    : "text-[#2a2521] hover:text-[#2a2521] hover:bg-[#fbf8f1]"
                } ${isSidebarCollapsed ? "justify-center" : ""}`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                {!isSidebarCollapsed && (
                  <span className="whitespace-nowrap overflow-hidden">{label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile sidebar */}
      {isMobileSidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#f3ede3]/85 z-50 backdrop-blur-sm md:hidden"
            onClick={closeMobileSidebar}
          />
          <aside className="fixed top-0 left-0 bottom-0 w-72 bg-[#f3ede3] border-r border-[rgba(42,37,33,0.14)] z-50 flex flex-col md:hidden">
  <div className="flex items-center justify-between px-5 py-5 border-b border-[rgba(42,37,33,0.14)]">
    <img src="/images/logo.png" alt="Smart Prep Station" className="h-10 w-auto" />
    <button
      onClick={closeMobileSidebar}
      className="text-[#2a2521] hover:text-[#2a2521] transition-colors"
    >
      <X className="w-5 h-5" />
    </button>
  </div>
  <nav className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#ebe3d6]">
    {links.map(({ href, label, icon: Icon, exact }) => {
      const active = isActive(href, exact);
      return (
        <Link
          key={href}
          href={href}
          onClick={closeMobileSidebar}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            active
              ? "bg-[#9c4a2f]/10 text-[#9c4a2f]"
              : "text-[#2a2521] hover:text-[#2a2521] hover:bg-[#fbf8f1]"
          }`}
        >
          <Icon className="w-4.5 h-4.5 shrink-0" />
          <span>{label}</span>
        </Link>
      );
    })}
  </nav>
</aside>
        </>
      )}
    </>
  );
}
