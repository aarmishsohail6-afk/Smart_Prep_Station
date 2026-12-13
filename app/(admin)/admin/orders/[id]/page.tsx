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
} from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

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
  PENDING: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CONFIRMED: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  PROCESSING: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  SHIPPED: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  DELIVERED: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CANCELLED: "bg-red-500/10 text-red-400",
  REFUNDED: "bg-[#101329] text-[#C9C6D6]",
};

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shippingCost: number;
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
    postalCode: string;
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  if (!order) {
    return <p className="text-[#C9C6D6]">Order not found.</p>;
  }

  const customerName = order.user?.name || order.guestName || "Guest";
  const customerEmail = order.user?.email || order.guestEmail || "";
  const customerPhone = order.guestPhone || order.address?.phone || "";

  return (
    <div className="space-y-6 max-w-5xl">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 text-[#C9C6D6] hover:text-[#C9C6D6] text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#C9C6D6] font-mono">
            {order.orderNumber}
          </h1>
          <p className="text-[#C9C6D6] text-sm mt-1">
            Placed on {formatDate(new Date(order.createdAt))}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.open(`/api/orders/${order.id}/invoice`, "_blank")}
            className="flex items-center gap-2 border border-[rgba(201,198,214,0.14)] hover:border-[#C9C6D6]/40 text-[#C9C6D6] hover:text-[#C9C6D6] font-medium py-1.5 px-4 rounded-xl text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Invoice
          </button>
          <span
            className={`text-sm font-medium px-3 py-1.5 rounded-full ${
              STATUS_STYLES[order.status] || "bg-[#101329] text-[#C9C6D6]"
            }`}
          >
            {order.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-[#C8FF1F]" />
              <h2 className="text-[#C9C6D6] font-bold text-sm">Customer</h2>
            </div>
            <p className="text-[#C9C6D6] text-sm">{customerName}</p>
            <p className="text-[#C9C6D6] text-sm flex items-center gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5" /> {customerEmail}
            </p>
            <p className="text-[#C9C6D6] text-sm flex items-center gap-1.5 mt-1">
              <Phone className="w-3.5 h-3.5" /> {customerPhone}
            </p>
          </div>

          {/* Items */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Package className="w-4 h-4 text-[#C8FF1F]" />
              <h2 className="text-[#C9C6D6] font-bold text-sm">Items</h2>
            </div>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-[#C9C6D6]">{item.productName}</p>
                    {item.variantName && (
                      <p className="text-[#C9C6D6] text-xs">{item.variantName}</p>
                    )}
                    <p className="text-[#C9C6D6] text-xs">
                      Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <p className="text-[#C9C6D6] font-medium">{formatPrice(item.totalPrice)}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 mt-4 border-t border-[rgba(201,198,214,0.14)]">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#C9C6D6]">Subtotal</span>
                <span className="text-[#C9C6D6]">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#C9C6D6]">Shipping</span>
                <span className="text-[#C9C6D6]">{formatPrice(order.shippingCost)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#C9C6D6]">Tax</span>
                <span className="text-[#C9C6D6]">{formatPrice(order.tax)}</span>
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

          {/* Shipping Address */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-[#C8FF1F]" />
              <h2 className="text-[#C9C6D6] font-bold text-sm">Shipping Address</h2>
            </div>
            <p className="text-[#C9C6D6] text-sm">{order.address.fullName}</p>
            <p className="text-[#C9C6D6] text-sm">
              {order.address.address}, {order.address.city},{" "}
              {order.address.country} - {order.address.postalCode}
            </p>
            <p className="text-[#C9C6D6] text-sm">{order.address.phone}</p>
          </div>

          {/* Customer notes */}
          {order.notes && (
            <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
              <h2 className="text-[#C9C6D6] font-bold text-sm mb-2">Customer Notes</h2>
              <p className="text-[#C9C6D6] text-sm">{order.notes}</p>
            </div>
          )}

          {/* Admin Notes */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-[#C8FF1F]" />
              <h2 className="text-[#C9C6D6] font-bold text-sm">Admin Notes</h2>
            </div>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={3}
              placeholder="Internal notes about this order (not visible to customer)..."
              className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 text-sm focus:outline-none focus:border-[#C8FF1F] resize-none"
            />
            <button
              onClick={saveAdminNotes}
              disabled={isSavingNotes}
              className="mt-3 flex items-center gap-2 bg-[#1D2244] hover:bg-[#101329] text-[#C9C6D6] text-sm font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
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
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <h2 className="text-[#C9C6D6] font-bold text-sm mb-3">Update Status</h2>

            {message && (
              <p className="text-[#C8FF1F] text-xs mb-3">{message}</p>
            )}

            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F] mb-3"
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
              className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 text-sm focus:outline-none focus:border-[#C8FF1F] resize-none mb-3"
            />

            <button
              onClick={updateStatus}
              disabled={isUpdatingStatus || newStatus === order.status}
              className="w-full flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-2.5 rounded-lg text-sm transition-colors"
            >
              {isUpdatingStatus && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Status
            </button>
          </div>

          {/* Status History */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-[#C8FF1F]" />
              <h2 className="text-[#C9C6D6] font-bold text-sm">History</h2>
            </div>
            <div className="space-y-3">
              {order.statusHistory.map((h) => (
                <div key={h.id} className="text-sm">
                  <p className="text-[#C9C6D6] font-medium">{h.status}</p>
                  {h.note && <p className="text-[#C9C6D6] text-xs mt-0.5">{h.note}</p>}
                  <p className="text-[#C9C6D6] text-xs mt-0.5">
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