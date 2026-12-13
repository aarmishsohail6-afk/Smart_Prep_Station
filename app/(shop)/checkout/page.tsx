"use client";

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

  useEffect(() => {
    setMounted(true);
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

  if (!mounted) return null;
  if (items.length === 0) return null;

  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-[#C9C6D6] hover:text-[#C9C6D6] text-sm mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Cart
        </Link>

        <h1 className="text-2xl font-bold text-[#C9C6D6] mb-6">Checkout</h1>

        <CheckoutProgress currentStep={currentStep} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          <div className="lg:col-span-2">
            <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-4 md:p-6">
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
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-28">
              <OrderSummary />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}