"use client";

import { formatShippingAddress } from "@/lib/formatAddress";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice as formatPrice, formatDate } from "@/lib/utils";
import {
  Loader2,
  ArrowLeft,
  Check,
  X,
  Download,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  productName: string;
  variantName?: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

interface StatusHistory {
  id: string;
  status: string;
  note?: string;
  createdAt: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shippingCost: number;
  isExpress?: boolean;
  discount: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
  address: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    areaName?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    mapAddress?: string | null;
  };
  statusHistory: StatusHistory[];
}

const STATUS_FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrder();
  }, []);

  async function fetchOrder() {
    setIsLoading(true);
    const res = await fetch(`/api/orders/${orderId}`);
    const data = await res.json();
    if (data.success) setOrder(data.data);
    setIsLoading(false);
  }

  function handleCancelClick() {
    const orderAge = Date.now() - new Date(order!.createdAt).getTime();
    if (orderAge > 2 * 60 * 60 * 1000) {
      toast.error("Customers can cancel their order within 2 hours after placing it. Once this 2-hour window has passed, the order is finalized and cannot be canceled or refunded under any circumstances.", { duration: 6000 });
      return;
    }
    setShowCancelModal(true);
  }

  async function confirmCancel() {
    if (!cancelReason) {
      toast.error("Please select a reason for cancellation");
      return;
    }

    setIsCancelling(true);
    setError("");

    const res = await fetch(`/api/orders/${orderId}/cancel`, { 
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: cancelReason })
    });
    const data = await res.json();

    if (res.ok) {
      toast.success("Order cancelled successfully");
      setShowCancelModal(false);
      fetchOrder();
    } else {
      setError(data.error || "Failed to cancel order");
    }

    setIsCancelling(false);
  }

  function handleDownloadInvoice() {
    window.open(`/api/orders/${orderId}/invoice`, "_blank");
  }

  if (isLoading) {
    return (
      <div className="acct-stack">
        <div className="acct-skel" style={{ height: 22, width: 120 }} />
        <div className="acct-skel" style={{ height: 460 }} />
      </div>
    );
  }

  if (!order) {
    return (
      <section className="acct-card acct-empty">
        <div className="badge-ic"><X size={34} /></div>
        <h3>
          Order <em>not found.</em>
        </h3>
        <p>We couldn’t find that order on your account.</p>
        <Link href="/account/orders" className="btn-paper">Back to orders</Link>
      </section>
    );
  }

  const currentStatusIndex = STATUS_FLOW.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED";

  // Cancel available only within 2 hours
  const orderAge = Date.now() - new Date(order.createdAt).getTime();
  const isPastCancelWindow = orderAge > 2 * 60 * 60 * 1000;
  const canCancel = order.status === "PENDING";

  return (
    <div className="acct-stack">
      <Link href="/account/orders" className="acct-back-link">
        <ArrowLeft size={16} />
        All orders
      </Link>

      {error && (
        <div className="acct-banner err" role="alert">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      )}

      <div className="acct-receipt-wrap">
        <section className="acct-receipt">
          <div className="top">
            <div>
              <p className="eyebrow">Order number</p>
              <div className="no">{order.orderNumber}</div>
              <p className="date">Placed on {formatDate(new Date(order.createdAt))}</p>
            </div>
            <span className="acct-pill" data-status={order.status}>{order.status.toLowerCase()}</span>
          </div>

          {isCancelled ? (
            <div className="acct-stamp-cancel">Cancelled</div>
          ) : (
            <ol className="acct-steps" aria-label="Order progress">
              {STATUS_FLOW.map((status, index) => {
                const done = index < currentStatusIndex;
                const cur = index === currentStatusIndex;
                return (
                  <li key={status} className={`st ${done ? "done" : ""} ${cur ? "cur" : ""}`}>
                    <span className="dot">{index <= currentStatusIndex ? <Check size={15} /> : index + 1}</span>
                    <span className="lb">{status.toLowerCase()}</span>
                  </li>
                );
              })}
            </ol>
          )}

          <p className="acct-sub">Items</p>
          <div>
            {order.items.map((item) => (
              <div key={item.id} className="acct-line">
                <span>
                  {item.productName}
                  {item.variantName && <span className="sm">{item.variantName}</span>}
                  <span className="sm">
                    Qty {item.quantity} × {formatPrice(item.unitPrice)}
                  </span>
                </span>
                <span className="lead" />
                <span className="v">{formatPrice(item.totalPrice)}</span>
              </div>
            ))}
          </div>

          <div className="acct-totals">
            <div className="acct-line">
              <span style={{ color: "var(--dim)" }}>Subtotal</span>
              <span className="lead" />
              <span className="v">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="acct-line">
              <span style={{ color: "var(--dim)" }}>Shipping</span>
              <span className="lead" />
              <span className="v" style={order.shippingCost === 0 ? { color: "var(--ok)" } : undefined}>
                {order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}
              </span>
            </div>
            {order.isExpress && (
              <div className="acct-line">
                <span style={{ color: "var(--dim)", fontSize: "0.85em" }}>Express Delivery</span>
              </div>
            )}
            {order.discount > 0 && (
              <div className="acct-line">
                <span style={{ color: "var(--dim)" }}>Discount</span>
                <span className="lead" />
                <span className="v" style={{ color: "var(--ok)" }}>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="acct-total">
              <span className="k">Total</span>
              <span className="v">{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="acct-two">
            <div>
              <p className="acct-sub">Delivering to</p>
              <p className="nm serif">{order.address.fullName}</p>
              <p>
                {formatShippingAddress(order.address)}
              </p>
              <p>{order.address.phone}</p>
{order.address?.latitude != null && order.address?.longitude != null && (
  <a href={`https://www.google.com/maps/search/?api=1&query=${order.address.latitude},${order.address.longitude}`} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 8, color: "var(--accent)", textDecoration: "underline", fontSize: 13.5 }}>
    View pinned location on Google Maps
  </a>
)}
            </div>
            <div>
              <p className="acct-sub">Payment</p>
              <p className="nm serif" style={{ textTransform: "capitalize" }}>
                {String(order.paymentMethod || "").replace(/_/g, " ").toLowerCase()}
              </p>
              <p style={{ textTransform: "capitalize", color: "var(--dim)" }}>
                {String(order.paymentStatus || "").replace(/_/g, " ").toLowerCase()}
              </p>
            </div>
          </div>

          <div className="acct-actions" style={{ marginTop: 30, paddingTop: 24, borderTop: "1px dashed var(--i30)" }}>
            <button onClick={handleDownloadInvoice} className="btn-paper-ghost">
              <Download size={16} />
              Download invoice
            </button>

            {canCancel && (
              <button
                onClick={handleCancelClick}
                disabled={isCancelling}
                className="btn-paper-ghost danger"
                style={isPastCancelWindow ? { opacity: 0.55 } : undefined}
              >
                {isCancelling ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                Cancel order
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Cancel Reason Modal */}
      {showCancelModal && (
        <div className="acct-modal-bg" role="dialog" aria-modal="true" aria-labelledby="cancel-title">
          <div className="acct-modal">
            <button onClick={() => setShowCancelModal(false)} className="acct-iconbtn x" aria-label="Close">
              <X size={16} />
            </button>
            <p className="eyebrow">Before you go</p>
            <h3 id="cancel-title">
              Cancel this <em>order?</em>
            </h3>
            <p>Please tell us why you are cancelling this order.</p>

            <div style={{ marginBottom: 22 }}>
              {["Found a better price elsewhere", "Changed my mind", "Ordered by mistake", "Shipping time is too long", "Other"].map((reason) => (
                <label key={reason} className="acct-opt">
                  <input
                    type="radio"
                    name="cancelReason"
                    value={reason}
                    checked={cancelReason === reason}
                    onChange={(e) => setCancelReason(e.target.value)}
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>

            <div className="acct-actions" style={{ marginTop: 0 }}>
              <button onClick={() => setShowCancelModal(false)} className="btn-paper-ghost" style={{ flex: 1 }}>
                Keep order
              </button>
              <button
                onClick={confirmCancel}
                disabled={isCancelling || !cancelReason}
                className="btn-paper danger"
                style={{ flex: 1 }}
              >
                {isCancelling ? <Loader2 size={16} className="animate-spin" /> : null}
                Confirm cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
