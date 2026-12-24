"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Package,
  MapPin,
  User,
  Mail,
  Phone,
  Loader2,
  ArrowLeft,
  Clock,
  Save,
  FileText,
  Download,
  BookOpen,
} from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { formatShippingAddress } from "@/lib/formatAddress";

const STATUS_OPTIONS = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-[#9c4a2f]/10 text-[#9c4a2f]",
  CONFIRMED: "bg-[#2a2521]/10 text-[#2a2521]",
  PROCESSING: "bg-[#2a2521]/10 text-[#2a2521]",
  SHIPPED: "bg-[#2a2521]/10 text-[#2a2521]",
  DELIVERED: "bg-[#9c4a2f]/10 text-[#9c4a2f]",
  CANCELLED: "bg-red-500/10 text-red-700",
  REFUNDED: "bg-[#f3ede3] text-[#2a2521]",
};

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shippingCost: number;
  isExpress?: boolean;
  tax: number;
  discount: number;
  total: number;
  notes?: string;
  adminNotes?: string;
  createdAt: string;
  guestEmail?: string;
  guestName?: string;
  guestPhone?: string;
  user?: { name?: string; email: string };
  items: {
    id: string;
    productName: string;
    variantName?: string;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
  }[];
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
  statusHistory: { id: string; status: string; note?: string; createdAt: string }[];
}

export default function AdminOrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newStatus, setNewStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [message, setMessage] = useState("");
  const [isMakingCovers, setIsMakingCovers] = useState(false);
  const [coverError, setCoverError] = useState("");

  useEffect(() => {
    fetchOrder();
  }, []);

  async function fetchOrder() {
    setIsLoading(true);
    const res = await fetch(`/api/admin/orders/${orderId}`);
    const data = await res.json();
    if (data.success) {
      setOrder(data.data);
      setNewStatus(data.data.status);
      setAdminNotes(data.data.adminNotes || "");
    }
    setIsLoading(false);
  }

  async function updateStatus() {
    if (!order || newStatus === order.status) return;

    setIsUpdatingStatus(true);
    setMessage("");

    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, note: statusNote }),
    });

    if (res.ok) {
      setMessage("Status updated and customer notified.");
      setStatusNote("");
      fetchOrder();
    } else {
      setMessage("Failed to update status.");
    }

    setIsUpdatingStatus(false);
  }

  async function saveAdminNotes() {
    setIsSavingNotes(true);
    await fetch(`/api/admin/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminNotes }),
    });
    setIsSavingNotes(false);
  }

  async function downloadCovers() {
    if (!order) return;
    setIsMakingCovers(true);
    setCoverError("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/covers`);
      if (!res.ok) {
        let msg = "Couldn't generate the covers.";
        try {
          const data = await res.json();
          if (data?.error) msg = data.error;
        } catch {}
        setCoverError(msg);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `covers-${order.orderNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      setCoverError("Couldn't reach the server to generate the covers. Please try again.");
    } finally {
      setIsMakingCovers(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
      </div>
    );
  }

  if (!order) {
    return <p className="text-[#2a2521]">Order not found.</p>;
  }

  const customerName = order.user?.name || order.guestName || "Guest";
  const customerEmail = order.user?.email || order.guestEmail || "";
  const customerPhone = order.guestPhone || order.address?.phone || "";

  return (
    <div className="space-y-6 max-w-5xl">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 text-[#2a2521] hover:text-[#2a2521] text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2a2521] font-mono">
            {order.orderNumber}
          </h1>
          <p className="text-[#2a2521] text-sm mt-1">
            Placed on {formatDate(new Date(order.createdAt))}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.open(`/api/orders/${order.id}/invoice`, "_blank")}
            className="flex items-center gap-2 border border-[rgba(42,37,33,0.14)] hover:border-[#2a2521]/40 text-[#2a2521] hover:text-[#2a2521] font-medium py-1.5 px-4 rounded-xl text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Invoice
          </button>
          <button
            onClick={downloadCovers}
            disabled={isMakingCovers}
            className="flex items-center gap-2 border border-[rgba(42,37,33,0.14)] hover:border-[#2a2521]/40 text-[#2a2521] hover:text-[#2a2521] font-medium py-1.5 px-4 rounded-xl text-sm transition-colors disabled:opacity-50"
          >
            {isMakingCovers ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
            Download Covers
          </button>
          <span
            className={`text-sm font-medium px-3 py-1.5 rounded-full ${
              STATUS_STYLES[order.status] || "bg-[#f3ede3] text-[#2a2521]"
            }`}
          >
            {order.status}
          </span>
        </div>
      </div>

      {coverError && (
        <div role="alert" className="flex items-start justify-between gap-3 bg-red-500/10 border border-red-500/30 text-red-700 rounded-xl px-4 py-3 text-sm">
          <p><span className="font-bold">Covers couldn&apos;t be made: </span>{coverError}</p>
          <button onClick={() => setCoverError("")} className="text-red-700/70 hover:text-red-700 font-bold leading-none" aria-label="Dismiss">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-[#9c4a2f]" />
              <h2 className="text-[#2a2521] font-bold text-sm">Customer</h2>
            </div>
            <p className="text-[#2a2521] text-sm">{customerName}</p>
            <p className="text-[#2a2521] text-sm flex items-center gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5" /> {customerEmail}
            </p>
            <p className="text-[#2a2521] text-sm flex items-center gap-1.5 mt-1">
              <Phone className="w-3.5 h-3.5" /> {customerPhone}
            </p>
          </div>

          {/* Items */}
          <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Package className="w-4 h-4 text-[#9c4a2f]" />
              <h2 className="text-[#2a2521] font-bold text-sm">Items</h2>
            </div>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-[#2a2521]">{item.productName}</p>
                    {item.variantName && (
                      <p className="text-[#2a2521] text-xs">{item.variantName}</p>
                    )}
                    <p className="text-[#2a2521] text-xs">
                      Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <p className="text-[#2a2521] font-medium">{formatPrice(item.totalPrice)}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 mt-4 border-t border-[rgba(42,37,33,0.14)]">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#2a2521]">Subtotal</span>
                <span className="text-[#2a2521]">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#2a2521]">Shipping</span>
                <span className="text-[#2a2521]">{formatPrice(order.shippingCost)}</span>
              </div>
              {order.isExpress && (
                <p className="text-xs text-[#9c4a2f] font-medium -mt-1">Express Delivery (within 5 days)</p>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#2a2521]">Tax</span>
                <span className="text-[#2a2521]">{formatPrice(order.tax)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#2a2521]">Discount</span>
                  <span className="text-[#9c4a2f]">-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-[rgba(42,37,33,0.14)]">
                <span className="text-[#2a2521] font-medium">Grand Total</span>
                <span className="text-[#2a2521] font-bold text-lg">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-[#9c4a2f]" />
              <h2 className="text-[#2a2521] font-bold text-sm">Shipping Address</h2>
            </div>
            <p className="text-[#2a2521] text-sm">{order.address.fullName}</p>
            <p className="text-[#2a2521] text-sm">
              {formatShippingAddress(order.address)}
            </p>
            <p className="text-[#2a2521] text-sm">{order.address.phone}</p>
{order.address?.latitude != null && order.address?.longitude != null && (
  <a href={`https://www.google.com/maps/search/?api=1&query=${order.address.latitude},${order.address.longitude}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[#9c4a2f] underline underline-offset-2">
    <MapPin className="w-3.5 h-3.5" />View pinned location on Google Maps
  </a>
)}
          </div>

          {/* Customer notes */}
          {order.notes && (
            <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
              <h2 className="text-[#2a2521] font-bold text-sm mb-2">Customer Notes</h2>
              <p className="text-[#2a2521] text-sm">{order.notes}</p>
            </div>
          )}

          {/* Admin Notes */}
          <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-[#9c4a2f]" />
              <h2 className="text-[#2a2521] font-bold text-sm">Admin Notes</h2>
            </div>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={3}
              placeholder="Internal notes about this order (not visible to customer)..."
              className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] placeholder-[#7b7166]/50 text-sm focus:outline-none focus:border-[#9c4a2f] resize-none"
            />
            <button
              onClick={saveAdminNotes}
              disabled={isSavingNotes}
              className="mt-3 flex items-center gap-2 bg-[#fbf8f1] hover:bg-[#f3ede3] text-[#2a2521] text-sm font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
            >
              {isSavingNotes ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save Notes
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Update */}
          <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
            <h2 className="text-[#2a2521] font-bold text-sm mb-3">Update Status</h2>

            {message && (
              <p className="text-[#9c4a2f] text-xs mb-3">{message}</p>
            )}

            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-3 py-2.5 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f] mb-3"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <textarea
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              rows={2}
              placeholder="Optional note (visible in history)..."
              className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-3 py-2.5 text-[#2a2521] placeholder-[#7b7166]/50 text-sm focus:outline-none focus:border-[#9c4a2f] resize-none mb-3"
            />

            <button
              onClick={updateStatus}
              disabled={isUpdatingStatus || newStatus === order.status}
              className="w-full flex items-center justify-center gap-2 bg-[#2a2521] hover:bg-[#453d36] disabled:opacity-50 text-[#f3ede3] font-bold py-2.5 rounded-lg text-sm transition-colors"
            >
              {isUpdatingStatus && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Status
            </button>
          </div>

          {/* Status History */}
          <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-[#9c4a2f]" />
              <h2 className="text-[#2a2521] font-bold text-sm">History</h2>
            </div>
            <div className="space-y-3">
              {order.statusHistory.map((h) => (
                <div key={h.id} className="text-sm">
                  <p className="text-[#2a2521] font-medium">{h.status}</p>
                  {h.note && <p className="text-[#2a2521] text-xs mt-0.5">{h.note}</p>}
                  <p className="text-[#2a2521] text-xs mt-0.5">
                    {formatDate(new Date(h.createdAt))}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
