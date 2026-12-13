"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { Loader2, MapPin, Phone, Mail, CreditCard, FileText } from "lucide-react";
import { useUIStore } from "@/store/ui";


export default function ReviewStep({ onBack, onOrderPlaced }: { 
  onBack: () => void;
  onOrderPlaced: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    router.prefetch("/order-confirmation");
  }, [router]);
  const { data: session } = useSession();
  const { items: cartItems, buyNowItem, clearCart, setBuyNowItem } = useCartStore();
  const items = buyNowItem ? [buyNowItem] : cartItems;
  const { contact, shipping, paymentMethod, couponCode, notes, areaName, deliveryFee, reset } = useCheckoutStore();

  const { addToast } = useUIStore();
  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState("");

  async function placeOrder() {
    setIsPlacing(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId || null,
            quantity: i.quantity,
          })),
          contact,
          shipping,
          areaName,
          deliveryFee,
          paymentMethod,
          couponCode: couponCode || null,
          notes,
        }),
      });

      const data = await res.json();


      if (res.ok) {
        onOrderPlaced();
        if (data.data?.order && typeof window !== "undefined") {
          try {
            sessionStorage.setItem("order_conf_" + data.data.orderId, JSON.stringify(data.data.order));
          } catch {}
        }
        if (buyNowItem) { setBuyNowItem(null); } else { clearCart(); }
        reset();

        fetch("/api/abandoned-cart", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: contact.email }),
        }).catch(() => {});
        addToast({
          type: "success",
          title: "Order Placed Successfully! 🎉",
          message: "Order " + data.data.orderNumber + " confirmed.",
        });
        router.push("/order-confirmation/" + data.data.orderId);
      } else {
        if (data.unavailableItems) {
          const list = data.unavailableItems
            .map((i: any) => `${i.name}: ${i.reason}`)
            .join(", ");
          setError(`${data.error} (${list})`);
        } else {
          setError(data.error || "Something went wrong placing your order.");
        }
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPlacing(false);
    }
  }

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold text-[#C9C6D6] mb-1">Review Your Order</h2>
      <p className="text-[#C9C6D6] text-sm mb-5">
        Please confirm everything looks correct before placing your order.
      </p>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Contact */}
      <div className="bg-[#101329] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Mail className="w-4 h-4 text-[#C8FF1F]" />
          <p className="text-[#C9C6D6] font-medium text-sm">Contact</p>
        </div>
        <p className="text-[#C9C6D6] text-sm">{contact.fullName}</p>
        <p className="text-[#C9C6D6] text-sm">{contact.email}</p>
        <p className="text-[#C9C6D6] text-sm">{contact.phone}</p>
      </div>

      {/* Shipping */}
      <div className="bg-[#101329] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-4 h-4 text-[#C8FF1F]" />
          <p className="text-[#C9C6D6] font-medium text-sm">Shipping Address</p>
        </div>
        <p className="text-[#C9C6D6] text-sm">{shipping.fullName}</p>
        <p className="text-[#C9C6D6] text-sm">
          {shipping.address}, {shipping.city}, {shipping.country} - {shipping.postalCode}
        </p>
        <p className="text-[#C9C6D6] text-sm">{shipping.phone}</p>
      </div>

      {/* Payment */}
      <div className="bg-[#101329] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <CreditCard className="w-4 h-4 text-[#C8FF1F]" />
          <p className="text-[#C9C6D6] font-medium text-sm">Payment Method</p>
        </div>
        <p className="text-[#C9C6D6] text-sm">
          {paymentMethod === "CASH_ON_DELIVERY" ? "Cash on Delivery" : paymentMethod}
        </p>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" /> Order Notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => useCheckoutStore.getState().setNotes(e.target.value)}
          rows={2}
          placeholder="Any special instructions for delivery..."
          className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] text-sm focus:outline-none focus:border-[#C8FF1F] resize-none"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={isPlacing}
          className="border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] font-medium py-3 px-6 rounded-xl text-sm transition-colors disabled:opacity-50 min-h-[48px]"
        >
          Back
        </button>
        <button
          type="submit"
          onClick={placeOrder}
          disabled={isPlacing}
          className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-60 text-[#161A35] font-bold py-3 px-6 rounded-xl text-sm transition-colors min-h-[48px]"
        >
          {isPlacing && <Loader2 className="w-4 h-4 animate-spin" />}
          Place Order
        </button>
      </div>
    </div>
  );
}