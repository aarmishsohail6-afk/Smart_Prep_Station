"use client";

import { useUIStore } from "@/store/ui";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X, User, ShoppingBag, Heart, Settings, LogOut, Home, Package, Tag, TrendingUp, Sparkles, Gift, Share2 } from "lucide-react";
import ShareModal from "@/components/shared/ShareModal";

const CATEGORIES = [
  { href: "/kitchen-gadgets", label: "Kitchen Gadgets" },
  { href: "/desk-organizers", label: "Desk Organizers" },
  { href: "/bathroom-essentials", label: "Bathroom Essentials" },
];

export default function MobileNav() {
  const { isMobileMenuOpen, toggleMobileMenu } = useUIStore();
  const { data: session } = useSession();
  const [isAffiliate, setIsAffiliate] = useState(false);
  const [affiliateCode, setAffiliateCode] = useState<string | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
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
          if (data.success && data.data) {
            setIsAffiliate(true);
            if (data.data?.affiliateCode) {
              setAffiliateCode(data.data.affiliateCode);
            }
          }
        })
        .catch(() => {});
    }
  }, [session?.user?.id]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-x-0 bottom-0 bg-[#101329]/60 z-40 backdrop-blur-sm transition-opacity duration-300 ${
          isMobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={toggleMobileMenu}
        style={{ top: navTop }}
      />

      {/* Drawer */}
      <div
        className={`fixed left-0 bottom-0 w-80 bg-[#161A35] border-r border-[rgba(201,198,214,0.14)] z-50 flex flex-col transition-transform duration-300 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ top: navTop }}
      >
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-8">
          {/* Main Links */}
          <div>
            <p className="text-[#9995AD] text-xs font-medium mb-2 px-3">
              Shop
            </p>
            <nav className="space-y-1">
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
                  className="flex items-center gap-3 px-3 min-h-[44px] text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                >
                  <Icon className="w-4 h-4 shrink-0 text-[#9995AD]" strokeWidth={1.5} />
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Categories */}
          <div>
            <p className="text-[#9995AD] text-xs font-medium mb-2 px-3">
              Categories
            </p>
            <nav className="space-y-1">
              {CATEGORIES.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={toggleMobileMenu}
                  className="flex items-center px-3 min-h-[44px] text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Account */}
          <div>
            <p className="text-[#9995AD] text-xs font-medium mb-2 px-3">
              Account
            </p>
            <nav className="space-y-1">
              {session?.user ? (
                <>
                  <Link
                    href="/account/profile"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 min-h-[44px] text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                  >
                    <User className="w-4 h-4 shrink-0 text-[#9995AD]" strokeWidth={1.5} />
                    Profile
                  </Link>
                  <Link
                    href="/account/orders"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 min-h-[44px] text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0 text-[#9995AD]" strokeWidth={1.5} />
                    My Orders
                  </Link>
                  <Link
                    href="/account/wishlist"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 min-h-[44px] text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                  >
                    <Heart className="w-4 h-4 shrink-0 text-[#9995AD]" strokeWidth={1.5} />
                    Wishlist
                  </Link>
                  {isAffiliate && (
                    <Link
                      href="/affiliate/dashboard"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 min-h-[44px] text-[#C8FF1F] hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                    >
                      <TrendingUp className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                      Affiliate Dashboard
                    </Link>
                  )}
                  {(session.user as any).role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 min-h-[44px] text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                    >
                      <Settings className="w-4 h-4 shrink-0 text-[#9995AD]" strokeWidth={1.5} />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      toggleMobileMenu();
                      signOut({ callbackUrl: "/" });
                    }}
                    className="w-full flex items-center gap-3 px-3 min-h-[44px] text-red-400 hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                  >
                    <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 min-h-[44px] text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#1D2244] rounded-lg transition-colors text-sm"
                  >
                    <User className="w-4 h-4 shrink-0 text-[#9995AD]" strokeWidth={1.5} />
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 min-h-[44px] text-[#C8FF1F] hover:bg-[#1D2244] rounded-lg transition-colors text-sm font-medium"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </nav>
          </div>

          {/* Share Action */}
          <div className="pt-2 border-t border-[rgba(201,198,214,0.14)]">
            <button
              type="button"
              onClick={() => {
                toggleMobileMenu();
                setIsShareModalOpen(true);
              }}
              className="w-full flex items-center gap-3 px-3 min-h-[44px] text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#1D2244] rounded-lg transition-colors text-sm active:scale-[0.97]"
            >
              <Share2 className="w-4 h-4 shrink-0 text-[#C8FF1F]" strokeWidth={1.5} />
              <span>Share Store Link</span>
            </button>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="SmartPrep Station — Premium Study Materials & Exam Preparation"
        text="Check out SmartPrep Station for premium study materials, competitive exams preparation, and more!"
        url={
          typeof window !== "undefined"
            ? affiliateCode
              ? `${window.location.origin}?ref=${affiliateCode}`
              : window.location.origin
            : undefined
        }
      />
    </>
  );
}