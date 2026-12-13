"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  Truck,
  Loader2,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface OrderItem {
  id: string;
  productName: string;
  variantName?: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
  items: OrderItem[];
  address: {
    fullName: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
  };
}

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderId = params.orderId as string;

  // Initialize immediately from sessionStorage to eliminate any loading flicker/delay
  const [order, setOrder] = useState<Order | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem(`order_conf_${orderId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && (parsed.id === orderId || parsed.orderNumber)) {
            return parsed;
          }
        }
      } catch {}
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem(`order_conf_${orderId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && (parsed.id === orderId || parsed.orderNumber)) {
            return false;
          }
        }
      } catch {}
    }
    return true;
  });

  const confettiFired = useRef(false);

  useEffect(() => {
    // If order is loaded, fire celebratory confetti from bottom corners
    if (order && !confettiFired.current) {
      confettiFired.current = true;
      const timer = setTimeout(() => {
        fireBottomConfetti();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [order]);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      const data = await res.json();
      if (data.success && data.data) {
        setOrder(data.data);
        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem(
              `order_conf_${orderId}`,
              JSON.stringify(data.data)
            );
          } catch {}
        }
        if (!confettiFired.current) {
          confettiFired.current = true;
          setTimeout(() => {
            fireBottomConfetti();
          }, 150);
        }
      }
    } catch {} finally {
      setIsLoading(false);
    }
  }

  async function fireBottomConfetti() {
    try {
      // Always use dynamic import to avoid Next.js ESM/CJS interop issues
      const canvasConfettiModule = await import("canvas-confetti");
      const confettiFn: any =
        typeof canvasConfettiModule === "function"
          ? canvasConfettiModule
          : (canvasConfettiModule as any).default;

      if (typeof confettiFn !== "function") {
        console.warn("canvas-confetti: could not resolve confetti function");
        return;
      }

      const duration = 3000;
      const end = Date.now() + duration;
      const colors = ["#C8FF1F", "#C9C6D6", "#B4EA10", "#C8FF1F", "#C8FF1F"];

      // Initial big punchy blasts from both bottom corners
      confettiFn({
        particleCount: 60,
        angle: 60,
        spread: 70,
        startVelocity: 55,
        origin: { x: 0, y: 1 },
        colors,
        gravity: 0.8,
      });
      confettiFn({
        particleCount: 60,
        angle: 120,
        spread: 70,
        startVelocity: 55,
        origin: { x: 1, y: 1 },
        colors,
        gravity: 0.8,
      });

      // Continuous upward fountain from bottom corners over duration
      (function frame() {
        confettiFn({
          particleCount: 6,
          angle: 60,
          spread: 60,
          startVelocity: 45,
          origin: { x: 0, y: 1 },
          colors,
          gravity: 0.8,
        });
        confettiFn({
          particleCount: 6,
          angle: 120,
          spread: 60,
          startVelocity: 45,
          origin: { x: 1, y: 1 },
          colors,
          gravity: 0.8,
        });
        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    } catch (e) {
      console.error("Confetti launch failed:", e);
    }
  }

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 12);

  if (isLoading && !order) {
    return (
      <div className="min-h-screen bg-[#161A35] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#161A35] flex items-center justify-center">
        <p className="text-[#C9C6D6]">Order not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-2xl mx-auto px-4 py-8 md:py-16">
        {/* Success header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-[#C8FF1F]/10 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-10 h-10 text-[#C8FF1F]" />
          </div>
          <h1 className="text-3xl font-bold text-[#C9C6D6] mb-2">
            Order Confirmed!
          </h1>
          <p className="text-[#C9C6D6]">
            Thank you for your purchase. We&apos;ve received your order and
            we&apos;ll get it ready for shipping.
          </p>
        </div>

        {/* Order number */}
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 mb-6 text-center">
          <p className="text-[#C9C6D6] text-sm mb-1">Order Number</p>
          <p className="text-[#C8FF1F] text-2xl font-bold font-mono">
            {order.orderNumber}
          </p>
          <p className="text-[#9995AD] text-xs mt-2">
            Placed on {formatDate(new Date(order.createdAt))}
          </p>
        </div>

        {/* Estimated delivery */}
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-[#C8FF1F]/10 rounded-xl flex items-center justify-center">
              <Truck className="w-5 h-5 text-[#C8FF1F]" />
            </div>
            <div>
              <p className="text-[#C9C6D6] font-medium text-sm">
                Estimated Delivery
              </p>
              <p className="text-[#C9C6D6] text-sm">
                {formatDate(estimatedDelivery)} (10-12 business days)
              </p>
            </div>
          </div>
        </div>

        {/* Order summary */}
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-4 h-4 text-[#C8FF1F]" />
            <h2 className="text-[#C9C6D6] font-bold">Order Summary</h2>
          </div>

          <div className="space-y-3 mb-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between text-sm gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-[#C9C6D6] truncate md:whitespace-normal md:line-clamp-2">{item.productName}</p>
                  {item.variantName && (
                    <p className="text-[#9995AD] text-xs">{item.variantName}</p>
                  )}
                  <p className="text-[#9995AD] text-xs">
                    Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                  </p>
                </div>
                <p className="text-[#C9C6D6] font-medium">{formatPrice(item.totalPrice)}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-4 border-t border-[rgba(201,198,214,0.14)]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#C9C6D6]">Subtotal</span>
              <span className="text-[#C9C6D6]">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#C9C6D6]">Shipping</span>
              <span className={order.shippingCost === 0 ? "text-[#C8FF1F]" : "text-[#C9C6D6]"}>
                {order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#C9C6D6]">Discount</span>
                <span className="text-[#C8FF1F]">-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-[rgba(201,198,214,0.14)]">
              <span className="text-[#C9C6D6] font-medium">Grand Total</span>
              <span className="text-[#C9C6D6] font-bold text-lg">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </div>

        {/* Shipping address */}
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 text-[#C8FF1F]" />
            <h2 className="text-[#C9C6D6] font-bold text-sm">Shipping Address</h2>
          </div>
          <p className="text-[#C9C6D6] text-sm">{order.address?.fullName}</p>
          <p className="text-[#C9C6D6] text-sm">
            {order.address?.address}, {order.address?.city},{" "}
            {order.address?.country} - {order.address?.postalCode}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/account/orders"
            className="flex-1 flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3.5 rounded-full transition-colors hover:shadow-sps-glow min-h-[48px]"
          >
            Track Order <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/products"
            className="flex-1 flex items-center justify-center border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] font-medium py-3.5 rounded-full transition-colors min-h-[48px]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}