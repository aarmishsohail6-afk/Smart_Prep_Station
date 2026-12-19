"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { Loader2, MapPin, Phone, Mail, CreditCard, FileText } from "lucide-react";
import { useUIStore } from "@/store/ui";
import { formatPrice, formatDate } from "@/lib/utils";
import type { ConfirmInfo } from "@/components/shop/PackOverlay";
import type { ReceiptData } from "@/components/shop/PackReceipt";


export default function ReviewStep({ onBack, onOrderPlaced, onPack }: { 
  onBack: () => void;
  onOrderPlaced: () => void;
  onPack: (items: { image?: string; name?: string; productId?: string }[], receipt: ReceiptData, confirm: ConfirmInfo) => void;
}) {
  const { data: session } = useSession();
  const { items: cartItems, buyNowItem, clearCart, setBuyNowItem } = useCartStore();
  const items = buyNowItem ? [buyNowItem] : cartItems;
  const { contact, shipping, paymentMethod, couponCode, notes, areaName, deliveryFee, mapLocation, reset } = useCheckoutStore();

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
          mapLocation,
          paymentMethod,
          couponCode: couponCode || null,
          notes,
        }),
      });

      const data = await res.json();
      const packItems = items.map((i) => ({ image: i.image, name: i.name, productId: i.productId }));

      if (res.ok) {
        onOrderPlaced();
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
        // the packing scene is the order confirmation page: box, receipt, then the order details
        const o = data.data?.order ?? {};
        const subtotal = Number(o.subtotal ?? items.reduce((a, i) => a + i.unitPrice * i.quantity, 0));
        const shippingCost = Number(o.shippingCost ?? deliveryFee ?? 0);
        const discount = Number(o.discount ?? 0);
        const tax = Number(o.tax ?? 0);
        const orderNumber = String(data.data?.orderNumber ?? o.orderNumber ?? "");
        const placed = o.createdAt ? new Date(o.createdAt) : new Date();
        const eta = new Date(placed); eta.setDate(eta.getDate() + 12);
        onPack(
          packItems,
          {
            orderNumber,
            lines: items.map((i) => ({ qty: i.quantity, name: i.name, amt: i.unitPrice * i.quantity, variant: i.variant ?? null })),
            subtotal, shipping: shippingCost, discount, tax, fmt: formatPrice,
            payment: paymentMethod === "CASH_ON_DELIVERY" ? "Cash on Delivery" : String(paymentMethod).replace(/_/g, " "),
            total: Number(o.total ?? Math.max(subtotal + shippingCost + tax - discount, 0)),
          },
          {
            orderId: String(data.data?.orderId ?? o.id ?? ""),
            orderNumber,
            placedOn: formatDate(placed),
            estimatedDelivery: formatDate(eta),
            addressName: shipping.fullName,
            addressLine: `${shipping.address}, ${shipping.city}, ${shipping.country} - ${shipping.postalCode}`,
          }
        );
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
      <h2 className="serif ck-h2">Review Your Order</h2>
      <p className="ck-lead">
        Please confirm everything looks correct before placing your order.
      </p>

      {error && (
        <div className="ck-alert">
          <p className="ck-err text-sm">{error}</p>
        </div>
      )}

      {/* Contact */}
      <div className="ck-row">
        <div className="flex items-center gap-2 mb-2">
          <Mail className="w-4 h-4 text-[var(--accent)]" />
          <p className="text-[var(--ink)] font-medium text-sm">Contact</p>
        </div>
        <p className="text-[var(--ink)] text-sm">{contact.fullName}</p>
        <p className="text-[var(--ink)] text-sm">{contact.email}</p>
        <p className="text-[var(--ink)] text-sm">{contact.phone}</p>
      </div>

      {/* Shipping */}
      <div className="ck-row">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-4 h-4 text-[var(--accent)]" />
          <p className="text-[var(--ink)] font-medium text-sm">Shipping Address</p>
        </div>
        <p className="text-[var(--ink)] text-sm">{shipping.fullName}</p>
        <p className="text-[var(--ink)] text-sm">
          {shipping.address}, {shipping.city}, {shipping.country} - {shipping.postalCode}
        </p>
        <p className="text-[var(--ink)] text-sm">{shipping.phone}</p>
        {mapLocation && (
          <p className="text-[var(--dim)] text-xs mt-1.5">
            Map pin: {mapLocation.mapAddress}
          </p>
        )}
      </div>

      {/* Payment */}
      <div className="ck-row">
        <div className="flex items-center gap-2 mb-2">
          <CreditCard className="w-4 h-4 text-[var(--accent)]" />
          <p className="text-[var(--ink)] font-medium text-sm">Payment Method</p>
        </div>
        <p className="text-[var(--ink)] text-sm">
          {paymentMethod === "CASH_ON_DELIVERY" ? "Cash on Delivery" : paymentMethod}
        </p>
      </div>

      {/* Notes */}
      <div>
        <label className="ck-label">
          <FileText className="w-3.5 h-3.5" /> Order Notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => useCheckoutStore.getState().setNotes(e.target.value)}
          rows={2}
          placeholder="Any special instructions for delivery..."
          className="ck-input ck-area"
        />
      </div>

      <div className="ck-actions">
        <button
          type="button"
          onClick={onBack}
          disabled={isPlacing}
          className="btn-paper-ghost ck-btn"
        >
          Back
        </button>
        <button
          type="submit"
          onClick={placeOrder}
          disabled={isPlacing}
          className="btn-paper ck-btn ck-place"
        >
          {isPlacing && <Loader2 className="w-4 h-4 animate-spin" />}
          Place Order
        </button>
      </div>
    </div>
  );
}
