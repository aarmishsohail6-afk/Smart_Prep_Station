"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useAdminUiStore } from "@/store/adminUi";
import {
  Menu,
  Bell,
  LogOut,
  User,
  ChevronRight,
  Plus,
  ExternalLink,
  X as XIcon,
} from "lucide-react";

const LABEL_MAP: Record<string, string> = {
  admin: "Dashboard",
  products: "Products",
  categories: "Categories",
  inventory: "Inventory",
  orders: "Orders",
  customers: "Customers",
  coupons: "Coupons",
  reviews: "Reviews",
  analytics: "Analytics",
  settings: "Settings",
  emails: "Email Templates",
  preview: "Preview",
  new: "New",
  edit: "Edit",
};

interface Notification {
  id: string;
  type: string;
  message: string;
  href: string;
}

export default function AdminHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { toggleMobileSidebar } = useAdminUiStore();
  const [mounted, setMounted] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifCount, setNotifCount] = useState(0);
  const [summary, setSummary] = useState({ pendingOrders: 0, pendingReviews: 0, lowStock: 0 });

  useEffect(() => {
    setMounted(true);
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  async function fetchNotifications() {
    try {
      const res = await fetch("/api/admin/notifications");
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data.notifications);
        setNotifCount(data.data.count);
        setSummary(data.data.summary);
      }
    } catch {
      // silent fail — polling should not break the UI
    }
  }

  async function markAsRead(id: string) {
    await fetch(`/api/admin/notifications/${id}/read`, { method: "PUT" });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    setNotifCount((c) => Math.max(0, c - 1));
  }

  async function markAllRead() {
    await fetch("/api/admin/notifications/all/read", { method: "PUT" });
    setNotifications([]);
    setNotifCount(0);
  }

  const segments = pathname.split("/").filter(Boolean);
  const pageTitle = LABEL_MAP[segments[segments.length - 1]] || "Dashboard";

  return (
    <header className="sticky top-0 z-30 bg-[#f3ede3] border-b border-[rgba(42,37,33,0.14)] px-5 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleMobileSidebar}
            className="md:hidden text-[#2a2521] hover:text-[#2a2521] transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-lg font-bold text-[#2a2521]">{pageTitle}</h1>
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs text-[#2a2521] mt-0.5">
              {segments.map((seg, i) => {
                const href = "/" + segments.slice(0, i + 1).join("/");
                const label = LABEL_MAP[seg] || seg;
                const isLast = i === segments.length - 1;
                return (
                  <span key={href} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight className="w-3 h-3" />}
                    {isLast ? (
                      <span className="text-[#2a2521]">{label}</span>
                    ) : (
                      <Link href={href} className="hover:text-[#2a2521] transition-colors">
                        {label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick action */}
          <Link
            href="/admin/products/new"
            className="hidden sm:flex items-center gap-1.5 bg-[#2a2521] hover:bg-[#453d36] text-[#f3ede3] font-bold text-xs px-3.5 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> New Product
          </Link>

          <a href="/shop"
  target="_blank"
  rel="noopener noreferrer"
  className="hidden sm:flex items-center gap-1.5 text-[#2a2521] hover:text-[#2a2521] text-xs transition-colors"
>
  View Store <ExternalLink className="w-3.5 h-3.5" />
</a>

          {/* Notification bell */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative w-9 h-9 flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors"
            >
              <Bell className="w-5 h-5" />
              {mounted && notifCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                  {notifCount > 9 ? "9+" : notifCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-72 bg-[#f3ede3] border border-[rgba(42,37,33,0.14)] rounded-xl shadow-xl z-20 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[rgba(42,37,33,0.14)]">
                    <p className="text-[#2a2521] text-sm font-medium">Notifications</p>
                  </div>
                  {/* Summary strip */}
                  {(summary.pendingOrders > 0 || summary.lowStock > 0) && (
                    <div className="px-4 py-2 border-b border-[rgba(42,37,33,0.14)] space-y-1">
                      {summary.pendingOrders > 0 && (
                        <Link href="/admin/orders?status=PENDING" onClick={() => setNotifOpen(false)} className="flex items-center justify-between text-xs text-[#2a2521] hover:text-[#2a2521]">
                          <span>Pending orders</span>
                          <span className="bg-[#9c4a2f]/20 text-[#9c4a2f] px-1.5 py-0.5 rounded-full font-bold">{summary.pendingOrders}</span>
                        </Link>
                      )}
                      {summary.lowStock > 0 && (
                        <Link href="/admin/inventory" onClick={() => setNotifOpen(false)} className="flex items-center justify-between text-xs text-[#2a2521] hover:text-[#2a2521]">
                          <span>Low stock variants</span>
                          <span className="bg-[#2a2521]/20 text-[#2a2521] px-1.5 py-0.5 rounded-full font-bold">{summary.lowStock}</span>
                        </Link>
                      )}
                    </div>
                  )}

                  {notifications.length === 0 ? (
                    <p className="text-[#2a2521] text-sm px-4 py-6 text-center">
                      No unread notifications
                    </p>
                  ) : (
                    <>
                      <div className="p-1 max-h-60 overflow-y-auto">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            className="flex items-start gap-2 px-3 py-2.5 hover:bg-[#fbf8f1] rounded-lg transition-colors"
                          >
                            <div className="flex-1 min-w-0">
                              {n.link ? (
                                <Link
                                  href={n.link}
                                  onClick={() => { markAsRead(n.id); setNotifOpen(false); }}
                                  className="block text-sm text-[#2a2521] hover:text-[#2a2521] truncate"
                                >
                                  {n.title}
                                </Link>
                              ) : (
                                <p className="text-sm text-[#2a2521] truncate">{n.title}</p>
                              )}
                              <p className="text-xs text-[#2a2521] truncate">{n.message}</p>
                            </div>
                            <button
                              onClick={() => markAsRead(n.id)}
                              className="text-[#2a2521] hover:text-[#9c4a2f] transition-colors shrink-0 mt-0.5"
                              title="Mark as read"
                            >
                              <XIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="px-4 py-2 border-t border-[rgba(42,37,33,0.14)]">
                        <button
                          onClick={markAllRead}
                          className="text-xs text-[#2a2521] hover:text-[#9c4a2f] transition-colors"
                        >
                          Mark all as read
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2"
            >
              <div className="w-9 h-9 bg-[#9c4a2f]/10 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-[#9c4a2f]" />
              </div>
              {mounted && (
                <span className="hidden sm:block text-[#2a2521] text-sm font-medium">
                  {session?.user?.name || "Admin"}
                </span>
              )}
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-48 bg-[#f3ede3] border border-[rgba(42,37,33,0.14)] rounded-xl shadow-xl z-20 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[rgba(42,37,33,0.14)]">
                    <p className="text-[#2a2521] text-sm font-medium truncate">
                      {session?.user?.name}
                    </p>
                    <p className="text-[#2a2521] text-xs truncate">{session?.user?.email}</p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        signOut({ callbackUrl: "/login" });
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-700 hover:bg-[#fbf8f1] rounded-lg transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}