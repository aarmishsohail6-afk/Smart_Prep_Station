"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { formatPrice } from "@/lib/utils";
import { useFreeShippingThreshold } from "@/lib/useFreeShippingThreshold";
import { qualifiesForFreeShipping } from "@/lib/free-shipping";
import { EXPRESS_DELIVERY_NAME } from "@/lib/delivery";
import { ChevronDown, ShoppingBag, Tag, Loader2, X, CheckCircle2 } from "lucide-react";

export default function OrderSummary() {
  const { items: cartItems, buyNowItem } = useCartStore();
  const items = buyNowItem ? [buyNowItem] : cartItems;
  const { couponCode, discount, setCouponCode, setDiscount, areaName, deliveryFee, isExpress, expressFee } = useCheckoutStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputCode, setInputCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState("");
  const [freeShippingCoupon, setFreeShippingCoupon] = useState(false);

  const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const freeThreshold = useFreeShippingThreshold();
  const isFreeByAmount = qualifiesForFreeShipping(subtotal, freeThreshold);
  const isShippingCalculated = !!areaName;
  const baseShipping = isFreeByAmount ? 0 : (isShippingCalculated ? deliveryFee : 0);
  const shippingCost = (freeShippingCoupon ? 0 : baseShipping) + (isExpress ? expressFee : 0);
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
    <div className="ck-sheet ck-summary">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 lg:cursor-default lg:pointer-events-none"
      >
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-[var(--accent)]" />
          <span className="serif ck-sum-title">
            Order Summary ({items.length})
          </span>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <ChevronDown className={`w-4 h-4 text-[var(--ink)] transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
        </div>
      </button>

      <div className={`${isExpanded ? "block" : "hidden"} lg:block`}>
        <div className="px-5 pb-5 space-y-4">
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <div className="relative w-12 h-[68px] bg-[var(--paper-2)] rounded-[3px_6px_6px_3px] overflow-hidden shrink-0">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute bottom-0 right-0 bg-[var(--ink)] text-[var(--page)] text-xs px-1.5 py-0.5 rounded-tl-lg font-bold leading-none">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[var(--ink)] text-sm leading-snug line-clamp-2">
                    {item.name}
                  </p>
                  {item.variant && (
                    <p className="text-[var(--dim)] text-xs">{item.variant}</p>
                  )}
                  <p className="text-[var(--dim)] text-xs">
                    Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                  </p>
                </div>
                <p className="text-[var(--ink)] text-sm font-medium shrink-0">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          {/* Coupon Input */}
          <div className="pt-3 border-t border-[var(--line)]">
            {couponCode ? (
              <div className="flex items-center justify-between ck-tag !mt-0 w-full justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" />
                  <span className="text-[var(--accent)] text-sm font-medium">
                    {couponCode}
                  </span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-[var(--ink)] hover:text-[var(--ink)] transition-colors"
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
                    className="ck-input ck-coupon"
                  />
                  <button
                    onClick={applyCoupon}
                    disabled={isApplying || !inputCode.trim()}
                    className="btn-paper-ghost ck-apply"
                  >
                    {isApplying ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Tag className="w-3.5 h-3.5" />
                    )}
                    Apply
                  </button>
                </div>
                {error && <p className="ck-err text-xs mt-1.5">{error}</p>}
              </div>
            )}
          </div>

          <div className="space-y-2 pt-3 border-t border-[var(--line)]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--ink)]">Subtotal</span>
              <span className="text-[var(--ink)]">{formatPrice(subtotal)}</span>
            </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--ink)]">Shipping</span>
                <span className={shippingCost === 0 && (isShippingCalculated || isFreeByAmount || freeShippingCoupon) ? "text-[var(--accent)]" : "text-[var(--ink)]"}>
                  {shippingCost === 0 && (isShippingCalculated || isFreeByAmount || freeShippingCoupon) ? "Free" : (!isShippingCalculated && !isExpress ? "-" : formatPrice(shippingCost))}
                </span>
              </div>
              {isExpress && (
                <p className="text-[var(--dim)] text-xs -mt-1">{EXPRESS_DELIVERY_NAME} (+{formatPrice(expressFee)})</p>
              )}
            {discount > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--ink)] flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-[var(--accent)]" /> Discount
                </span>
                <span className="text-[var(--accent)]">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
              <span className="text-[var(--ink)] font-medium">Grand Total</span>
              <span className="serif ck-total">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}