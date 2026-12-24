"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import FooterWord from "@/components/shop/FooterWord";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Search, ShoppingBag, Menu, X, User } from "lucide-react";
import { useUIStore } from "@/store/ui";
import { useCartStore } from "@/store/cart";
import { useFreeShippingThreshold } from "@/lib/useFreeShippingThreshold";

export function BookshopAnnouncement() {
  const threshold = useFreeShippingThreshold();
  return (
    <div className="ann" role="region" aria-label="Bookshop notice">
      {threshold > 0 ? (
        <span>
          Free delivery on orders over{" "}
          <span className="ann-b">Rs {Math.round(threshold).toLocaleString("en-US")}</span>
        </span>
      ) : (
        <span>Cash on delivery across Pakistan</span>
      )}
    </div>
  );
}

const NAV = [
  { label: "All Products", href: "/products" },
  { label: "Featured", href: "/products?isFeatured=true" },
  { label: "Bundle Deals", href: "/products?isBundleDeal=true" },
];

function NavLinks({ active }: { active: boolean }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const qs = active ? params.toString() : "";
  const isActive = (href: string) => {
    if (!active) return false;
    const [path, q = ""] = href.split("?");
    return pathname === path && qs === q;
  };
  return (
    <>
      {NAV.map((n) => (
        <Link key={n.label} href={n.href} className={isActive(n.href) ? "is-active" : ""}>
          {n.label}
        </Link>
      ))}
    </>
  );
}

export function BookshopHeader() {
  const { data: session } = useSession();
  const { isMobileMenuOpen, openCart, openSearch, toggleMobileMenu } = useUIStore();
  const totalItems = useCartStore((s) =>
    s.items.reduce((acc, item) => acc + item.quantity, 0)
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pop the counter whenever the bag count goes up
  const prev = useRef<number | null>(null);
  const [pop, setPop] = useState(0);
  useEffect(() => {
    if (!mounted) return;
    if (prev.current !== null && totalItems > prev.current) setPop((n) => n + 1);
    prev.current = totalItems;
  }, [totalItems, mounted]);

  return (
    <header className="hdr">
      <Link href="/shop" className="brand" aria-label="Smart Prep Station home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.png" alt="Smart Prep Station" className="brand-logo" />
      </Link>

      <nav className="nav-links hidden md:flex" aria-label="Primary">
        <Suspense fallback={<NavLinks active={false} />}>
          <NavLinks active />
        </Suspense>
      </nav>

      <div className="hdr-acts">
        <button
          type="button"
          onClick={openSearch}
          className="icon-btn-paper"
          aria-label="Search products"
        >
          <Search className="w-5 h-5" />
        </button>

        <Link
          href={session ? "/account" : "/login"}
          className="icon-btn-paper hidden sm:grid"
          aria-label={session ? "Account" : "Sign in"}
          title={session ? "Account" : "Sign in"}
        >
          <User className="w-5 h-5" />
        </Link>

        <button
          type="button"
          onClick={openCart}
          className={`bag-pill${mounted && totalItems > 0 ? "" : " is-empty"}`}
          data-bag-target
          aria-label={mounted && totalItems > 0 ? `Open bag (${totalItems} items)` : "Open bag"}
        >
          <ShoppingBag className="w-5 h-5" />
          {mounted && totalItems > 0 && (
            <span key={pop} className={`bag-n ${pop ? "is-pop" : ""}`}>{totalItems}</span>
          )}
        </button>

        <button
          type="button"
          onClick={toggleMobileMenu}
          className="icon-btn-paper hdr-menu"
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}

const FOOTER_SECTIONS = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/products" },
      { label: "Featured", href: "/products?isFeatured=true" },
      { label: "Bundle Deals", href: "/products?isBundleDeal=true" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Earn with Us",
    links: [{ label: "Affiliate Program", href: "/affiliate" }],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Track Order", href: "/track-order" },
      { label: "Returns Policy", href: "/refund-policy" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Shipping Policy", href: "/shipping-policy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function BookshopFooter() {
  return (
    <footer
      style={{
        background: "var(--paper-2)",
        color: "var(--ink)",
        borderTop: "1px solid var(--line)",
      }}
    >
      <div className="oak-ledge" aria-hidden="true" />
      <div
        style={{
          padding: "clamp(48px, 6vw, 80px) var(--pad) clamp(24px, 3vw, 36px)",
          maxWidth: "1360px",
          margin: "0 auto",
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--line)]">
          <div className="md:col-span-4 space-y-4">
            <p className="eyebrow">Ace your exams</p>
            <h2
              className="serif"
              style={{ fontSize: "clamp(28px, 3.2vw, 40px)", lineHeight: 1.08, letterSpacing: "-0.02em" }}
            >
              Smart Prep <em>Station</em>
            </h2>
            <p style={{ color: "var(--dim)", maxWidth: "38ch", fontSize: "14px", lineHeight: 1.65 }}>
              Your trusted destination for high-quality past papers, comprehensive subject notes, revision booklets, and essential study materials designed for Aga Khan Examination Board.
            </p>
          </div>

          {FOOTER_SECTIONS.map((sec) => (
            <div key={sec.title} className="md:col-span-2 space-y-3">
              <p className="cap" style={{ color: "var(--dim)" }}>
                {sec.title}
              </p>
              <ul className="space-y-2.5 text-sm">
                {sec.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-[var(--accent)] transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <FooterWord />

        <div
          className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
          style={{ color: "var(--dim)" }}
        >
          <span>© {new Date().getFullYear()} Smart Prep Station. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
