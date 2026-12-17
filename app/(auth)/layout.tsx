import { BookshopFooter } from "@/components/shop/BookshopChrome";
import ScrollToTop from "@/components/shared/ScrollToTop";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import "@/app/(shop)/shop/bookshop.css";

// Auth pages render the landing header themselves (SiteHeader). The layout adds the rest of the
// shared chrome so login, register, etc. match the landing page: footer, WhatsApp
// and scroll-to-top buttons.
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="shop-bookshop min-h-screen">
      {children}
      <BookshopFooter />
      <ScrollToTop />
      <WhatsAppButton />
    </div>
  );
}
