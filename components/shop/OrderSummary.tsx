"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD, DEFAULT_SHIPPING_COST } from "@/lib/constants";
import { ChevronDown, ShoppingBag, Tag, Loader2, X, CheckCircle2 } from "lucide-react";

export default function OrderSummary() {
  const { items: cartItems, buyNowItem } = useCartStore();
  const items = buyNowItem ? [buyNowItem] : cartItems;
  const { couponCode, discount, setCouponCode, setDiscount, areaName, deliveryFee } = useCheckoutStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputCode, setInputCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState("");
  const [freeShippingCoupon, setFreeShippingCoupon] = useState(false);

  const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const isShippingCalculated = !!areaName;
  const baseShipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : (isShippingCalculated ? deliveryFee : 0);
  const shippingCost = freeShippingCoupon ? 0 : baseShipping;
  const totalPrice = Math.max(subtotal + shippingCost - discount, 0);

  async function applyCoupon() {
    if (!inputCode.trim()) return;

    setIsApplying(true);
    setError("");

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inputCode.trim(), orderAmount: subtotal }),
      });

      const data = await res.json();

      if (res.ok) {
        setCouponCode(data.data.code);
        setDiscount(data.data.discount);
        setFreeShippingCoupon(data.data.freeShipping);
      } else {
        setError(data.error || "Invalid coupon code");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsApplying(false);
    }
  }

  function removeCoupon() {
    setCouponCode("");
    setDiscount(0);
    setFreeShippingCoupon(false);
    setInputCode("");
    setError("");
  }

  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 lg:cursor-default lg:pointer-events-none"
      >
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-[#C8FF1F]" />
          <span className="text-[#C9C6D6] font-bold">
            Order Summary ({items.length})
          </span>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <ChevronDown className={`w-4 h-4 text-[#C9C6D6] transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
        </div>
      </button>

      <div className={`${isExpanded ? "block" : "hidden"} lg:block`}>
        <div className="px-5 pb-5 space-y-4">
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <div className="relative w-14 h-14 bg-[#101329] rounded-lg overflow-hidden shrink-0">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute bottom-0 right-0 bg-[#C8FF1F] text-[#161A35] text-xs px-1.5 py-0.5 rounded-tl-lg font-bold leading-none">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[#C9C6D6] text-sm font-medium truncate">
                    {item.name}
                  </p>
                  {item.variant && (
                    <p className="text-[#9995AD] text-xs">{item.variant}</p>
                  )}
                  <p className="text-[#9995AD] text-xs">
                    Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                  </p>
                </div>
                <p className="text-[#C9C6D6] text-sm font-medium shrink-0">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          {/* Coupon Input */}
          <div className="pt-3 border-t border-[rgba(201,198,214,0.14)]">
            {couponCode ? (
              <div className="flex items-center justify-between bg-[#C8FF1F]/10 border border-[#C8FF1F]/20 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C8FF1F]" />
                  <span className="text-[#C8FF1F] text-sm font-medium">
                    {couponCode}
                  </span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <div className="flex gap-2">
                  <input
                    value={inputCode}
                    onChange={(e) => {
                      setInputCode(e.target.value.toUpperCase());
                      setError("");
                    }}
                    placeholder="Coupon code"
                    className="flex-1 bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] text-sm focus:outline-none focus:border-[#C8FF1F] transition-colors"
                  />
                  <button
                    onClick={applyCoupon}
                    disabled={isApplying || !inputCode.trim()}
                    className="flex items-center gap-1.5 bg-[#101329] hover:bg-[#252B54] disabled:opacity-50 text-[#C9C6D6] text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
                  >
                    {isApplying ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Tag className="w-3.5 h-3.5" />
                    )}
                    Apply
                  </button>
                </div>
                {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
              </div>
            )}
          </div>

          <div className="space-y-2 pt-3 border-t border-[rgba(201,198,214,0.14)]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#C9C6D6]">Subtotal</span>
              <span className="text-[#C9C6D6]">{formatPrice(subtotal)}</span>
            </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#C9C6D6]">Shipping</span>
                <span className={shippingCost === 0 && (isShippingCalculated || subtotal >= FREE_SHIPPING_THRESHOLD || freeShippingCoupon) ? "text-[#C8FF1F]" : "text-[#C9C6D6]"}>
                  {shippingCost === 0 && (isShippingCalculated || subtotal >= FREE_SHIPPING_THRESHOLD || freeShippingCoupon) ? "Free" : (!isShippingCalculated ? "-" : formatPrice(shippingCost))}
                </span>
              </div>
            {discount > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#C9C6D6] flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-[#C8FF1F]" /> Discount
                </span>
                <span className="text-[#C8FF1F]">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-[rgba(201,198,214,0.14)]">
              <span className="text-[#C9C6D6] font-medium">Grand Total</span>
              <span className="text-[#C9C6D6] font-bold text-lg">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}