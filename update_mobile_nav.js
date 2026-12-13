
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx";

const code = `"use client";

import { useUIStore } from "@/store/ui";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, User, ShoppingBag, Heart, Settings, LogOut, Home, Package, TrendingUp, Sparkles, Gift } from "lucide-react";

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
  const [openSection, setOpenSection] = useState<string | null>("Navigate");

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

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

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
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* Section: Navigate / Quick Links */}
          <div className="border-b border-[rgba(255,255,255,0.08)] pb-2">
            <button
              onClick={() => toggleSection("Quick Links")}
              className="w-full flex items-center justify-between text-white font-bold text-base py-3 px-2"
            >
              <span>Quick Links</span>
              <ChevronDown
                className={\`w-5 h-5 text-[#BFBFBF] transition-transform duration-300 \${
                  openSection === "Quick Links" ? "rotate-180 text-white" : ""
                }\`}
              />
            </button>
            <div
              className={\`overflow-hidden transition-all duration-300 ease-in-out \${
                openSection === "Quick Links" ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
              }\`}
            >
              <nav className="flex flex-col space-y-1 pb-2">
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
                    className="flex items-center gap-3 px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm"
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* Section: Categories */}
          <div className="border-b border-[rgba(255,255,255,0.08)] pb-2">
            <button
              onClick={() => toggleSection("Categories")}
              className="w-full flex items-center justify-between text-white font-bold text-base py-3 px-2"
            >
              <span>Categories</span>
              <ChevronDown
                className={\`w-5 h-5 text-[#BFBFBF] transition-transform duration-300 \${
                  openSection === "Categories" ? "rotate-180 text-white" : ""
                }\`}
              />
            </button>
            <div
              className={\`overflow-hidden transition-all duration-300 ease-in-out \${
                openSection === "Categories" ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
              }\`}
            >
              <nav className="flex flex-col space-y-1 pb-2">
                {CATEGORIES.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={toggleMobileMenu}
                    className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm"
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* Section: About Us */}
          <div className="border-b border-[rgba(255,255,255,0.08)] pb-2">
            <button
              onClick={() => toggleSection("About Us")}
              className="w-full flex items-center justify-between text-white font-bold text-base py-3 px-2"
            >
              <span>About Us</span>
              <ChevronDown
                className={\`w-5 h-5 text-[#BFBFBF] transition-transform duration-300 \${
                  openSection === "About Us" ? "rotate-180 text-white" : ""
                }\`}
              />
            </button>
            <div
              className={\`overflow-hidden transition-all duration-300 ease-in-out \${
                openSection === "About Us" ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
              }\`}
            >
              <nav className="flex flex-col space-y-1 pb-2">
                <Link href="/about" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">Our Story</Link>
                <Link href="/contact" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">Contact Us</Link>
                <Link href="/affiliate" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">Affiliate Program</Link>
              </nav>
            </div>
          </div>

          {/* Section: Help */}
          <div className="border-b border-[rgba(255,255,255,0.08)] pb-2">
            <button
              onClick={() => toggleSection("Help")}
              className="w-full flex items-center justify-between text-white font-bold text-base py-3 px-2"
            >
              <span>Help</span>
              <ChevronDown
                className={\`w-5 h-5 text-[#BFBFBF] transition-transform duration-300 \${
                  openSection === "Help" ? "rotate-180 text-white" : ""
                }\`}
              />
            </button>
            <div
              className={\`overflow-hidden transition-all duration-300 ease-in-out \${
                openSection === "Help" ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }\`}
            >
              <nav className="flex flex-col space-y-1 pb-2">
                <Link href="/faq" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">FAQ</Link>
                <Link href="/track-order" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">Track Order</Link>
                <Link href="/refund-policy" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">Returns Policy</Link>
                <Link href="/privacy" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">Privacy Policy</Link>
                <Link href="/shipping-policy" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">Shipping Policy</Link>
                <Link href="/terms" onClick={toggleMobileMenu} className="flex items-center px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm">Terms & Conditions</Link>
              </nav>
            </div>
          </div>

          {/* Section: Account */}
          <div className="pb-2">
            <button
              onClick={() => toggleSection("Account")}
              className="w-full flex items-center justify-between text-white font-bold text-base py-3 px-2"
            >
              <span>Account</span>
              <ChevronDown
                className={\`w-5 h-5 text-[#BFBFBF] transition-transform duration-300 \${
                  openSection === "Account" ? "rotate-180 text-white" : ""
                }\`}
              />
            </button>
            <div
              className={\`overflow-hidden transition-all duration-300 ease-in-out \${
                openSection === "Account" ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }\`}
            >
              <nav className="flex flex-col space-y-1 pb-2">
                {session?.user ? (
                  <>
                    <Link
                      href="/account/profile"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      My Orders
                    </Link>
                    <Link
                      href="/account/wishlist"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm"
                    >
                      <Heart className="w-4 h-4" />
                      Wishlist
                    </Link>
                    {isAffiliate && (
                      <Link
                        href="/affiliate/dashboard"
                        onClick={toggleMobileMenu}
                        className="flex items-center gap-3 px-3 py-2.5 text-[#F7FF00] hover:font-bold rounded-xl transition-all text-sm"
                      >
                        <TrendingUp className="w-4 h-4" />
                        Affiliate Dashboard
                      </Link>
                    )}
                    {(session.user as any).role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={toggleMobileMenu}
                        className="flex items-center gap-3 px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm"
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
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 hover:font-bold rounded-xl transition-all text-sm"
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
                      className="flex items-center gap-3 px-3 py-2.5 text-[#BFBFBF] hover:text-white hover:font-bold rounded-xl transition-all text-sm"
                    >
                      <User className="w-4 h-4" />
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#F7FF00] hover:font-bold rounded-xl transition-all text-sm"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </nav>
            </div>
          </div>
          
        </div>
      </div>
    </>
  );
}
`;

fs.writeFileSync(file, code);

