"use client";

import { formatShippingAddress } from "@/lib/formatAddress";
import { useState } from "react";
import { Search, Loader2, Check, MapPin } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import "@/app/(shop)/marginalia-pages.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STATUS_FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

interface OrderResult {
  orderNumber: string;
  status: string;
  total: number;
  subtotal: number;
  shippingCost: number;
  isExpress?: boolean;
  discount: number;
  createdAt: string;
  items: { id: string; productName: string; variantSnapshot?: any; quantity: number; totalPrice: number }[];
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

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [errs, setErrs] = useState<{ order?: boolean; email?: boolean }>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOrder(null);

    const found = { order: !orderNumber.trim(), email: !EMAIL_RE.test(email.trim()) };
    setErrs(found);
    if (found.order || found.email) return;

    setIsLoading(true);

    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
      );
      const data = await res.json();

      if (res.ok) {
        setOrder(data.data);
      } else {
        setError(data.error || "Order not found");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const currentStatusIndex = order ? STATUS_FLOW.indexOf(order.status) : -1;
  const isCancelled = order?.status === "CANCELLED";

  return (
    <div className="sp-page narrow">
      <p className="sp-eyebrow">Where is my order</p>
      <h1 className="sp-h1">
        Track your <em>order</em>.
      </h1>
      <p className="sp-lead">
        Enter your order number and email to check your order status.
      </p>

      <form onSubmit={handleSubmit} noValidate className="sp-card sp-form-card">
        {error && <div className="sp-banner err">{error}</div>}

        <div className={`sp-field ${errs.order ? "err" : ""}`}>
          <label htmlFor="track-order">Order number</label>
          <input
            id="track-order"
            value={orderNumber}
            onChange={(e) => {
              setOrderNumber(e.target.value);
              if (errs.order) setErrs({ ...errs, order: false });
            }}
            placeholder="SPS-482913"
          />
          {errs.order && <p className="sp-msg">Enter your order number.</p>}
        </div>
        <div className={`sp-field ${errs.email ? "err" : ""}`}>
          <label htmlFor="track-email">Email address</label>
          <input
            id="track-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errs.email) setErrs({ ...errs, email: false });
            }}
            placeholder="you@example.com"
          />
          {errs.email && <p className="sp-msg">Enter a valid email, like name@example.com.</p>}
        </div>

        <button type="submit" disabled={isLoading} className="sp-btn" style={{ marginTop: 6 }}>
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Track Order
        </button>
      </form>

      {order && (
        <div className="sp-card">
          <div className="sp-order-top">
            <div>
              <p className="sp-eyebrow">Order number</p>
              <p className="sp-order-no">{order.orderNumber}</p>
            </div>
            <span className="sp-pill">{order.status}</span>
          </div>

          {!isCancelled && (
            <div className="sp-steps">
              {STATUS_FLOW.map((status, index) => {
                const isDone = index <= currentStatusIndex;
                return (
                  <div key={status} className="sp-step">
                    <div className="dot-col">
                      <div className={`sp-dot ${isDone ? "done" : ""}`}>
                        {isDone ? <Check className="w-3.5 h-3.5" /> : index + 1}
                      </div>
                      <span className="lbl">{status}</span>
                    </div>
                    {index < STATUS_FLOW.length - 1 && (
                      <div className={`bar ${index < currentStatusIndex ? "done" : ""}`} />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="sp-sec">
            <p className="cap">Items</p>
            {order.items.map((item) => {
              const variantName = item.variantSnapshot ? (item.variantSnapshot as any).variantName || (item.variantSnapshot as any).sku : null;
              const unitPrice = item.quantity > 0 ? item.totalPrice / item.quantity : 0;
              return (
                <div key={item.id} className="sp-row">
                  <div>
                    <b style={{ fontWeight: 500 }}>{item.productName}</b>
                    {variantName && <small>{variantName}</small>}
                    <small>Qty: {item.quantity} &times; {formatPrice(unitPrice)}</small>
                  </div>
                  <span>{formatPrice(item.totalPrice)}</span>
                </div>
              );
            })}

            <div className="sp-sec" style={{ marginTop: 14, paddingTop: 12 }}>
              <div className="sp-row" style={{ color: "var(--dim)" }}>
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal || 0)}</span>
              </div>
              <div className="sp-row" style={{ color: "var(--dim)" }}>
                <span>Shipping</span>
                <span>{(order.shippingCost || 0) === 0 ? "Free" : formatPrice(order.shippingCost)}</span>
              </div>
              {order.isExpress && (
                <div className="sp-row" style={{ color: "var(--dim)", fontSize: "0.85em", marginTop: -4 }}>
                  <span>Express Delivery</span>
                  <span />
                </div>
              )}
              {(order.discount || 0) > 0 && (
                <div className="sp-row" style={{ color: "#8c2a1b" }}>
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="sp-row" style={{ alignItems: "baseline", paddingTop: 10 }}>
                <span>Total</span>
                <span className="sp-total">{formatPrice(order.total || 0)}</span>
              </div>
            </div>
          </div>

          <div className="sp-sec">
            <p className="cap">
              <MapPin className="w-4 h-4" /> Shipping address
            </p>
            <p style={{ fontSize: 14.5 }}>{order.address.fullName}</p>
            <p style={{ fontSize: 14.5, color: "var(--dim)" }}>
              {formatShippingAddress(order.address)}
            </p>
{order.address?.latitude != null && order.address?.longitude != null && (
  <a href={`https://www.google.com/maps/search/?api=1&query=${order.address.latitude},${order.address.longitude}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14, color: "var(--accent)", textDecoration: "underline" }}>
    View pinned location on Google Maps
  </a>
)}
          </div>
        </div>
      )}
    </div>
  );
}
