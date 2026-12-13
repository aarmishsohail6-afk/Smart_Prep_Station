"use client";

import { BookshopHeader } from "@/components/shop/BookshopChrome";
import BookshopCartDrawer from "@/components/shop/BookshopCartDrawer";
import SearchModal from "@/components/layout/SearchModal";
import MobileNav from "@/components/layout/MobileNav";
import "@/app/(shop)/shop/bookshop.css";

/**
 * The landing-page (/shop) header, used on every page of the site so the
 * header never changes between routes.
 *
 * `withPortals` mounts the search modal, bag drawer and mobile menu that the
 * header buttons open. Pages that already render them (ShopShell) leave it off.
 */
export default function SiteHeader({ withPortals = false }: { withPortals?: boolean }) {
  return (
    <div className="shop-bookshop site-hdr">
      <BookshopHeader />
      {withPortals && (
        <>
          <BookshopCartDrawer />
          <SearchModal />
          <MobileNav />
        </>
      )}
    </div>
  );
}
