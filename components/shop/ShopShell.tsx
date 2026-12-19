"use client";

import { usePathname } from "next/navigation";
import {
  BookshopHeader,
  BookshopFooter,
} from "@/components/shop/BookshopChrome";
import BookshopCartDrawer from "@/components/shop/BookshopCartDrawer";
import "@/app/(shop)/shop/bookshop.css";
import { useEffect } from "react";
import { prefetchBookModel } from "@/lib/bookModel";

interface ShopShellProps {
  children: React.ReactNode;
  portals: React.ReactNode;
}

export default function ShopShell({ children, portals }: ShopShellProps) {
  const pathname = usePathname();
  const isBookshopHome = pathname === "/shop";
  // Pages that share the bookshop look (cream paper, landing header and footer)
  // Pages already in the cream paper look. Everything else keeps a dark body between the shared header and footer.
  const isPaperPage =
    isBookshopHome ||
    pathname === "/products" ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/affiliate") ||
    pathname.startsWith("/order-confirmation") ||
    ["/faq", "/track-order", "/contact", "/refund-policy", "/shipping-policy", "/privacy", "/terms", "/checkout"].includes(pathname);
  useEffect(() => {
    if (isBookshopHome) prefetchBookModel().catch(() => {});
  }, [isBookshopHome]);

  // On a fresh visit the page opens with the notice bar already scrolled away, so the header sits
  // at the very top and the hero (Physics in the middle) is framed right under it. Next.js and the
  // browser both reset the scroll position after hydration, so this is re-applied for a moment
  // (until the visitor scrolls or touches the page themselves).
  useEffect(() => {
    if (!isBookshopHome) return;
    let nav: PerformanceNavigationTiming | undefined;
    try {
      nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    } catch {}
    if (nav && (nav.type === "reload" || nav.type === "back_forward")) return; // keep the browser's own position
    if (window.location.hash) return;
    let touched = false;
    const stop = () => { touched = true; };
    const evs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
    const apply = () => {
      if (touched) return;
      const ann = document.querySelector<HTMLElement>(".shop-bookshop .ann");
      const y = ann ? ann.offsetHeight : 0;
      if (y > 0 && window.scrollY < y) window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
    };
    apply();
    const ts = [0, 60, 200, 500, 1000].map((ms) => window.setTimeout(apply, ms));
    const r = requestAnimationFrame(() => requestAnimationFrame(apply));
    return () => {
      ts.forEach(clearTimeout);
      cancelAnimationFrame(r);
      evs.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [isBookshopHome]);

  // Every shop page gets the exact same chrome as the landing page: header, footer,
  // bag drawer, WhatsApp and scroll-to-top buttons. Pages that were not redesigned in the paper
  // look keep their own dark body between the header and footer.
  return (
    <div className="shop-bookshop min-h-screen">
      <BookshopHeader />
      <main className={isPaperPage ? undefined : "shop-dark-main"}>{children}</main>
      <BookshopFooter />
      <BookshopCartDrawer />
      {portals}
    </div>
  );
}
