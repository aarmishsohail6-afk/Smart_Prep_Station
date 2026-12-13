import ShopShell from "@/components/shop/ShopShell";
import CartDrawer from "@/components/layout/CartDrawer";
import MobileNav from "@/components/layout/MobileNav";
import SearchModal from "@/components/layout/SearchModal";
import WishlistSync from "@/components/shared/WishlistSync";
import CartSync from "@/components/shared/CartSync";
import ToastNotifications from "@/components/shared/ToastNotifications";
import QuickViewModal from "@/components/shop/QuickViewModal";
import ScrollToTop from "@/components/shared/ScrollToTop";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import AffiliateTracker from "@/components/shared/AffiliateTracker";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ShopShell
      portals={
        <>
          <AffiliateTracker />
          <WishlistSync />
          <CartSync />
          <MobileNav />
          <CartDrawer />
          <SearchModal />
          <ToastNotifications />
          <QuickViewModal />
          <ScrollToTop />
          <WhatsAppButton />
        </>
      }
    >
      {children}
    </ShopShell>
  );
}