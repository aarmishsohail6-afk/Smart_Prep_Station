"use client";

import PackOverlay, { warmPackAnimation } from "@/components/shop/PackOverlay";
import type { PackItem } from "@/lib/packAnimation";
import type { ReceiptData } from "@/components/shop/PackReceipt";
import "../marginalia-pages.css";
import "../checkout.css";
import PaymentStep from "@/components/shop/PaymentStep";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore, STEP_ORDER } from "@/store/checkout";
import CheckoutProgress from "@/components/shop/CheckoutProgress";
import OrderSummary from "@/components/shop/OrderSummary";
import { ArrowLeft } from "lucide-react";
import ContactStep from "@/components/shop/ContactStep";
import ShippingStep from "@/components/shop/ShippingStep";
import ReviewStep from "@/components/shop/ReviewStep";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items: cartItems, buyNowItem } = useCartStore();
  const items = buyNowItem ? [buyNowItem] : cartItems;
  const { currentStep, setStep } = useCheckoutStore();
  const [mounted, setMounted] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [pack, setPack] = useState<{ items: PackItem[]; href: string; receipt?: ReceiptData } | null>(null);

  useEffect(() => {
    setMounted(true);
    warmPackAnimation(); // preload so the packing animation starts instantly
  }, []);

  useEffect(() => {
    if (mounted && items.length === 0 && !orderPlaced) {
      router.push("/cart");
    }
  }, [mounted, items, router, orderPlaced]);

  // Track abandoned cart when user reaches checkout
  useEffect(() => {
    if (!mounted || items.length === 0) return;

    const contact = useCheckoutStore.getState().contact;
    const email = contact?.email || (session?.user as any)?.email;
    if (!email) return;

    fetch("/api/abandoned-cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        items: items.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          price: i.unitPrice,
          image: i.image,
        })),
        totalValue: items.reduce((sum, i) => sum + (i.unitPrice ?? 0) * i.quantity, 0),
      }),
    }).catch(() => {});

    return () => {};
  }, [mounted, items, session, currentStep]);

  // Each step starts from the top, so a short step never opens on the footer
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [currentStep]);

  if (!mounted) return null;
  if (pack) return <PackOverlay items={pack.items} receipt={pack.receipt} onDone={() => router.push(pack.href)} />;
  if (items.length === 0) return null;

  return (
    <div className="ck">
      <div className="ck-wrap">
        <header className="sp-page ck-top">
          <Link href="/cart" className="ck-back">
            <span aria-hidden="true">
              <ArrowLeft className="w-4 h-4" />
            </span>
            Back to Cart
          </Link>

          <p className="sp-eyebrow">Almost yours</p>
          <h1 className="sp-h1">
            Complete your <em>checkout</em>.
          </h1>
          <p className="sp-lead">A few short steps and your books are on their way.</p>
        </header>

        <CheckoutProgress currentStep={currentStep} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-10 items-start">
          <div className="lg:col-span-2">
            <div className="ck-sheet ck-form">
              {currentStep === "contact" && (
                <ContactStep onNext={() => setStep("shipping")} />
              )}

              {currentStep === "shipping" && (
                <ShippingStep
                  onNext={() => setStep("payment")}
                  onBack={() => setStep("contact")}
                />
              )}

              {currentStep === "payment" && (
                <PaymentStep
                  onNext={() => setStep("review")}
                  onBack={() => setStep("shipping")}
                />
              )}

              {currentStep === "review" && (
                <ReviewStep
                  onBack={() => setStep("payment")}
                  onOrderPlaced={() => setOrderPlaced(true)}
                  onPack={(its, href, receipt) => setPack({ items: its, href, receipt })}
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-1 lg:self-stretch">
            <div className="lg:sticky lg:top-28">
              <OrderSummary />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}