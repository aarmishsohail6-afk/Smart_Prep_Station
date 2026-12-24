"use client";

import { estimatedDeliveryDate, deliveryEtaLabel, EXPRESS_DELIVERY_NAME } from "@/lib/delivery";
import { formatShippingAddress } from "@/lib/formatAddress";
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
import BookStack from "@/components/shop/BookStack";
import "../../checkout.css";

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
  isExpress?: boolean;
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
    areaName?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    mapAddress?: string | null;
  };
}

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderId = params.orderId as string;

  // Server and first client render must match, so start empty and read the cached order after mount.
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(`order_conf_${orderId}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && (parsed.id === orderId || parsed.orderNumber)) {
          setOrder(parsed);
          setIsLoading(false);
        }
      }
    } catch {}
  }, [orderId]);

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
      const colors = ["#9c4a2f", "#2a2521", "#d8c3a3", "#5f6b56", "#3f4b57"];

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

  const estimatedDelivery = estimatedDeliveryDate(order?.createdAt ?? new Date(), order?.isExpress);

  if (isLoading && !order) {
    return (
      <div className="ck ck-center">
        <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="ck ck-center">
        <p className="serif ck-h2">Order not found.</p>
      </div>
    );
  }

  return (
    <div className="ck">
      <div className="ck-wrap">
        {/* Success header: the ordered books, stacked like the bag */}
        <header className="ck-done">
          <BookStack
            items={order.items.map((i: any) => ({
              id: i.id,
              productId: i.productId ?? i.productName,
              name: i.productName,
              quantity: i.quantity,
            }))}
          />
          <h1 className="serif ck-h1">
            <CheckCircle2 className="ck-done-tick" aria-hidden="true" />
            Order Confirmed!
          </h1>
          <p className="ck-done-p">
            Thank you for your purchase. We&apos;ve received your order and
            we&apos;ll get it ready for shipping.
          </p>
        </header>

        <div className="ck-done-grid">
          {/* Order summary */}
          <section className="ck-sheet ck-pad">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-4 h-4 text-[var(--accent)]" />
              <h2 className="serif ck-sum-title">Order Summary</h2>
            </div>

            <div className="mb-4">
              {order.items.map((item) => (
                <div key={item.id} className="ck-line">
                  <div className="flex-1 min-w-0">
                    <p className="serif ck-line-name">{item.productName}</p>
                    {item.variantName && <p className="ck-dim">{item.variantName}</p>}
                    <p className="ck-dim">
                      Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <p className="tabular-nums">{formatPrice(item.totalPrice)}</p>
                </div>
              ))}
            </div>

            <dl className="ck-totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd className={order.shippingCost === 0 ? "text-[var(--accent)]" : ""}>
                  {order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}
                </dd>
              </div>
              {order.isExpress && (
                <div>
                  <dt className="ck-dim text-xs">{EXPRESS_DELIVERY_NAME}</dt>
                  <dd />
                </div>
              )}
              {order.discount > 0 && (
                <div>
                  <dt>Discount</dt>
                  <dd className="text-[var(--accent)]">-{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="ck-grand">
                <dt>Grand Total</dt>
                <dd className="serif ck-total">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          <aside className="space-y-5">
            {/* Order number: a library-style slip */}
            <div className="ck-ticket">
              <p className="ck-dim">Order Number</p>
              <p className="serif ck-ordno">{order.orderNumber}</p>
              <p className="ck-dim">Placed on {formatDate(new Date(order.createdAt))}</p>
            </div>

            {/* Estimated delivery */}
            <div className="ck-row flex items-center gap-3">
              <span className="ck-ico"><Truck className="w-5 h-5" /></span>
              <div>
                <p className="font-medium text-sm">Estimated Delivery</p>
                <p className="ck-dim">{formatDate(estimatedDelivery)} ({deliveryEtaLabel(order.isExpress)})</p>
              </div>
            </div>

            {/* Shipping address */}
            <div className="ck-row">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-[var(--accent)]" />
                <h2 className="font-medium text-sm">Shipping Address</h2>
              </div>
              <p className="text-sm">{order.address?.fullName}</p>
              <p className="text-sm">
                {formatShippingAddress(order.address)}
              </p>
{order.address?.latitude != null && order.address?.longitude != null && (
  <a href={`https://www.google.com/maps/search/?api=1&query=${order.address.latitude},${order.address.longitude}`} target="_blank" rel="noopener noreferrer" className="text-sm text-[var(--accent)] underline mt-1 inline-block">
    View pinned location on Google Maps
  </a>
)}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <Link href="/account/orders" className="btn-paper ck-btn">
                Track Order <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/products" className="btn-paper-ghost ck-btn">
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
