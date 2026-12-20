"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useUIStore } from "@/store/ui";
import { useCartStore } from "@/store/cart";
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  User,
  Package,
  LogOut,
  Settings,
  TrendingUp,
} from "lucide-react";
import { signOut } from "next-auth/react";

const NAV_LINKS = [
  { href: "/products", label: "All Products" },
  { href: "/products?isFeatured=true", label: "Featured" },
  { href: "/products?isBundleDeal=true", label: "Bundle Deals" },
];

export default function Header() {
  const pathname = usePathname();
  const [currentQuery, setCurrentQuery] = useState("");
  const { data: session } = useSession();
  const { isMobileMenuOpen, openCart, openSearch, toggleMobileMenu } = useUIStore();
  const totalItems = useCartStore((state) => state.items.reduce((acc, i) => acc + i.quantity, 0));
  const lastAddedId = useCartStore((state) => state.lastAddedId);
  const clearLastAdded = useCartStore((state) => state.clearLastAdded);
  const [cartBounce, setCartBounce] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isAffiliate, setIsAffiliate] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCurrentQuery(window.location.search);
  }, [pathname]);

  useEffect(() => {
    if (session?.user?.id) {
      fetch("/api/affiliate/me", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setIsAffiliate(true);
          }
        })
        .catch(() => {});
    }
  }, [session?.user?.id]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (lastAddedId) {
      setCartBounce(true);
      const timer = setTimeout(() => {
        setCartBounce(false);
        clearLastAdded();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [lastAddedId, clearLastAdded]);

  return (
    <header
      className="sticky top-0 z-50 bg-[#f3ede3] border-b border-[rgba(42, 37, 33, 0.13)]"
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Mobile Menu */}
            <button
              onClick={toggleMobileMenu}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              className="md:hidden w-10 h-10 flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" strokeWidth={1.75} />
              ) : (
                <Menu className="w-6 h-6" strokeWidth={1.75} />
              )}
            </button>

          {/* Logo */}
          <Link href="/" className="text-[1.2rem] sm:text-xl md:text-2xl font-bold whitespace-nowrap shrink-0 mx-auto md:mx-0 absolute left-[45%] sm:left-1/2 -translate-x-1/2 md:static md:translate-x-0">
            <span className="text-[#2a2521]">Smart Prep</span>{" "}
            <span className="text-[#9c4a2f]">Station</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => {
              const queryParams = new URLSearchParams(currentQuery);
              let isActive = false;
              if (link.href === "/products") {
                isActive = pathname === "/products" && !queryParams.has("isFeatured") && !queryParams.has("isBundleDeal");
              } else {
                const url = new URL(link.href, "http://localhost");
                isActive = pathname === url.pathname;
                url.searchParams.forEach((val, key) => {
                  if (queryParams.get(key) !== val) isActive = false;
                });
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors relative py-1 ${
                    isActive ? "text-[#2a2521] font-bold" : "text-[#2a2521] hover:text-[#2a2521]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#9c4a2f] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-0 sm:gap-2">
            {/* Search */}
            <button
              onClick={openSearch}
              className="w-10 h-10 md:w-9 md:h-9 flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors">
              <Search className="w-6 h-6 md:w-5 md:h-5" />
            </button>

            {/* Cart */}
            <button
              onClick={openCart}
              data-bag-target
              className={`relative w-10 h-10 md:w-9 md:h-9 flex items-center justify-center text-[#2a2521] hover:text-[#2a2521] transition-colors ${cartBounce ? "scale-125" : ""}`}>
              <ShoppingCart className="w-6 h-6 md:w-5 md:h-5" />
              {mounted && totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#9c4a2f] text-[#fbf8f1] text-xs rounded-full flex items-center justify-center font-bold">
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}
            </button>

            {/* User Menu */}
            {mounted && session?.user ? (
              <div className="relative hidden sm:block">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-1.5 text-[#2a2521] hover:text-[#2a2521] transition-colors"
                >
                  <div className="w-8 h-8 bg-[#9c4a2f]/10 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-[#9c4a2f]" />
                  </div>
                </button>

                {userMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-48 bg-[#fbf8f1] border border-[rgba(42, 37, 33, 0.13)] rounded-xl shadow-xl z-20 overflow-hidden">
                      <div className="px-4 py-3 border-b border-[rgba(42, 37, 33, 0.13)]">
                        <p className="text-[#2a2521] text-sm font-medium truncate">
                          {session.user.name}
                        </p>
                        <p className="text-[#2a2521] text-xs truncate">
                          {session.user.email}
                        </p>
                      </div>
                      <div className="p-1">
                        {(session.user as any).role === "ADMIN" && (
                          <Link
                            href="/admin"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-[#2a2521] hover:text-[#2a2521] hover:bg-[#fbf8f1] rounded-lg transition-colors"
                          >
                            <Settings className="w-4 h-4" />
                            Admin Panel
                          </Link>
                        )}
                        <Link
                          href="/account/orders"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-[#2a2521] hover:text-[#2a2521] hover:bg-[#fbf8f1] rounded-lg transition-colors"
                        >
                          <Package className="w-4 h-4" />
                          My Orders
                        </Link>
                        <Link
                          href="/account/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-[#2a2521] hover:text-[#2a2521] hover:bg-[#fbf8f1] rounded-lg transition-colors"
                        >
                          <User className="w-4 h-4" />
                          Profile
                        </Link>
                        {isAffiliate && (
                          <Link
                            href="/affiliate/dashboard"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-[#9c4a2f] hover:bg-[#fbf8f1] rounded-lg transition-colors"
                          >
                            <TrendingUp className="w-4 h-4" />
                            Affiliate Dashboard
                          </Link>
                        )}
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            signOut({ callbackUrl: "/" });
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-[#fbf8f1] rounded-lg transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : mounted ? (
              <Link
                href="/login"
                className="hidden sm:flex items-center gap-1.5 text-sm text-[#2a2521] hover:text-[#2a2521] transition-colors"
              >
                <User className="w-4 h-4" />
                Login
              </Link>
            ) : null}

            
          </div>
        </div>
      </div>
    </header>
  );
}