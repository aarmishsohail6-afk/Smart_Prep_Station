"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Loader2, Package, ChevronRight, Download } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  paymentMethod: string;
  guestEmail?: string;
  user?: { name?: string; email: string };
  items: { id: string }[];
}

const STATUS_OPTIONS = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

const PAYMENT_STATUS_OPTIONS = ["ALL", "PENDING", "PAID", "FAILED", "REFUNDED"];

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-[#9c4a2f]/10 text-[#9c4a2f]",
  CONFIRMED: "bg-[#2a2521]/10 text-[#2a2521]",
  PROCESSING: "bg-[#2a2521]/10 text-[#2a2521]",
  SHIPPED: "bg-[#2a2521]/10 text-[#2a2521]",
  DELIVERED: "bg-[#9c4a2f]/10 text-[#9c4a2f]",
  CANCELLED: "bg-red-500/10 text-red-700",
  REFUNDED: "bg-[#f3ede3] text-[#2a2521]",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchOrders();
  }, [status, paymentStatus, page]);

  async function fetchOrders() {
    setIsLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "20",
      ...(status !== "ALL" && { status }),
      ...(paymentStatus !== "ALL" && { paymentStatus }),
      ...(search && { search }),
      ...(dateFrom && { dateFrom }),
      ...(dateTo && { dateTo }),
    });

    const res = await fetch(`/api/admin/orders?${params}`);
    const data = await res.json();
    if (data.success) {
      setOrders(data.data);
      setPagination(data.pagination);
    }
    setIsLoading(false);
  }

  // Download invoices (4 per A4 page) for the ticked orders, or for ALL orders matching the filters
  function downloadInvoices() {
    const params = new URLSearchParams();
    if (selected.length) {
      params.set("ids", selected.join(","));
    } else {
      if (status !== "ALL") params.set("status", status);
      if (paymentStatus !== "ALL") params.set("paymentStatus", paymentStatus);
      if (search) params.set("search", search);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
    }
    const a = document.createElement("a");
    a.href = `/api/admin/orders/invoices?${params}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function toggleOne(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleAll() {
    const ids = orders.map((o) => o.id);
    setSelected((prev) => (ids.every((id) => prev.includes(id)) ? prev.filter((x) => !ids.includes(x)) : Array.from(new Set([...prev, ...ids]))));
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#2a2521]">Orders</h1>

      {/* Filters */}
      <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-4 space-y-3">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2a2521]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order number or email..."
              className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg pl-10 pr-4 py-2.5 text-[#2a2521] placeholder-[#7b7166]/50 text-sm focus:outline-none focus:border-[#9c4a2f]"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f]"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "All Statuses" : s}
              </option>
            ))}
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f]"
          >
            {PAYMENT_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "All Payments" : `Payment: ${s}`}
              </option>
            ))}
          </select>

          <input
            type="date"
            title="From date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f]"
          />
          <input
            type="date"
            title="To date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f]"
          />

          <button
            type="submit"
            className="bg-[#2a2521] hover:bg-[#453d36] text-[#f3ede3] font-bold px-5 py-2.5 rounded-lg text-sm transition-colors"
          >
            Search
          </button>
          <button
            type="button"
            onClick={downloadInvoices}
            className="inline-flex items-center gap-2 border border-[#2a2521] text-[#2a2521] hover:bg-[#2a2521] hover:text-[#f3ede3] font-bold px-5 py-2.5 rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            {selected.length ? `Download ${selected.length} selected invoice(s)` : "Download invoices (filtered)"}
          </button>
        </form>
        <p className="text-xs text-[#7b7166]">
          Tick orders to download only those, or leave all unticked to download every order matching the filters above. 4 invoices per A4 page, in one PDF.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-16 text-center">
          <Package className="w-12 h-12 text-[#2a2521] mx-auto mb-3" />
          <p className="text-[#2a2521]">No orders found.</p>
        </div>
      ) : (
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(42,37,33,0.14)] text-left">
                <th className="px-5 py-3">
                  <input type="checkbox" onChange={toggleAll} checked={orders.length > 0 && orders.every((o) => selected.includes(o.id))} />
                </th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Order</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Customer</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Date</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Items</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Total</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-[rgba(42,37,33,0.14)] last:border-0 hover:bg-[#fbf8f1]/30">
                  <td className="px-5 py-3">
                    <input type="checkbox" checked={selected.includes(order.id)} onChange={() => toggleOne(order.id)} />
                  </td>
                  <td className="px-5 py-3 text-[#2a2521] font-mono text-sm">
                    {order.orderNumber}
                  </td>
                  <td className="px-5 py-3 text-[#2a2521] text-sm">
                    {order.user?.email || order.guestEmail}
                  </td>
                  <td className="px-5 py-3 text-[#2a2521] text-sm">
                    {formatDate(new Date(order.createdAt))}
                  </td>
                  <td className="px-5 py-3 text-[#2a2521] text-sm">
                    {order.items.length}
                  </td>
                  <td className="px-5 py-3 text-[#2a2521] font-medium text-sm">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        STATUS_STYLES[order.status] || "bg-[#f3ede3] text-[#2a2521]"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-[#2a2521] hover:text-[#9c4a2f] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 py-4 border-t border-[rgba(42,37,33,0.14)]">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521] disabled:opacity-40 text-sm"
              >
                Previous
              </button>
              <span className="text-[#2a2521] text-sm">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page === pagination.totalPages}
                className="px-3 py-1.5 rounded-lg border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521] disabled:opacity-40 text-sm"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}