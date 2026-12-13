
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx";

const code = `"use client";

import { useUIStore } from "@/store/ui";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X, User, ShoppingBag, Heart, Settings, LogOut, Home, Package, Tag, TrendingUp, Sparkles, Gift } from "lucide-react";

const CATEGORIES = [
  { href: "/kitchen-gadgets", label: "Kitchen Gadgets" },
  { href: "/desk-organizers", label: "Desk Organizers" },
  { href: "/bathroom-essentials", label: "Bathroom Essentials" },
];

export default function MobileNav() {
  const { isMobileMenuOpen, toggleMobileMenu } = useUIStore();
  const { data: session } = useSession();
  const [isAffiliate, setIsAffiliate] = useState(false);
  const [navTop, setNavTop] = useState(100);

  useEffect(() => {
    const handleScroll = () => {
      const header = document.querySelector("header");
      if (header) {
        setNavTop(header.getBoundingClientRect().bottom);
      } else {
        setNavTop(Math.max(64, 100 - window.scrollY));
      }
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (session?.user?.id) {
      fetch("/api/affiliate/me", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setIsAffiliate(true);
          }
        })
        .catch(() => {});
    }
  }, [session?.user?.id]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={\`fixed inset-x-0 bottom-0 bg-[#050226]/60 z-40 backdrop-blur-sm transition-opacity duration-300 \${
          isMobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }\`}
        onClick={toggleMobileMenu}
        style={{ top: navTop }}
      />

      {/* Drawer */}
      <div
        className={\`fixed left-0 bottom-0 w-80 bg-[#0C064D] border-r border-[rgba(255,255,255,0.08)] z-50 flex flex-col transition-transform duration-300 \${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }\`}
        style={{ top: navTop }}
      >
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Main Links */}
          <div>
            <p className="text-[#8B8B8B] text-xs uppercase tracking-wider mb-2 px-2">
              Navigate
            </p>
            <nav className="space-y-0.5">
              {[
                { href: "/", label: "Home", icon: Home },
                { href: "/products", label: "All Products", icon: Package },
                { href: "/products?isFeatured=true", label: "Featured", icon: Sparkles },
                { href: "/products?isBundleDeal=true", label: "Bundle Deals", icon: Gift },
                
              ].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={toggleMobileMenu}
                  className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Categories */}
          <div>
            <p className="text-[#8B8B8B] text-xs uppercase tracking-wider mb-2 px-2">
              Categories
            </p>
            <nav className="space-y-0.5">
              {CATEGORIES.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={toggleMobileMenu}
                  className="flex items-center px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Account */}
          <div>
            <p className="text-[#8B8B8B] text-xs uppercase tracking-wider mb-2 px-2">
              Account
            </p>
            <nav className="space-y-0.5">
              {session?.user ? (
                <>
                  <Link
                    href="/account/profile"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </Link>
                  <Link
                    href="/account/orders"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    My Orders
                  </Link>
                  <Link
                    href="/account/wishlist"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                  >
                    <Heart className="w-4 h-4" />
                    Wishlist
                  </Link>
                  {isAffiliate && (
                    <Link
                      href="/affiliate/dashboard"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#F7FF00] hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                    >
                      <TrendingUp className="w-4 h-4" />
                      Affiliate Dashboard
                    </Link>
                  )}
                  {(session.user as any).role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                    >
                      <Settings className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      toggleMobileMenu();
                      signOut({ callbackUrl: "/" });
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                  >
                    <User className="w-4 h-4" />
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 py-2.5 text-[#F7FF00] hover:bg-[#1A117A] rounded-xl transition-colors text-sm font-medium"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}
`;

fs.writeFileSync(file, code);

