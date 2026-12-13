"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Loader2, Package, ChevronRight } from "lucide-react";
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

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CONFIRMED: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  PROCESSING: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  SHIPPED: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  DELIVERED: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CANCELLED: "bg-red-500/10 text-red-400",
  REFUNDED: "bg-[#101329] text-[#C9C6D6]",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchOrders();
  }, [status, page]);

  async function fetchOrders() {
    setIsLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "20",
      ...(status !== "ALL" && { status }),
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

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#C9C6D6]">Orders</h1>

      {/* Filters */}
      <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-4 space-y-3">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C9C6D6]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order number or email..."
              className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg pl-10 pr-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 text-sm focus:outline-none focus:border-[#C8FF1F]"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "All Statuses" : s}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
          />

          <button
            type="submit"
            className="bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold px-5 py-2.5 rounded-lg text-sm transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-16 text-center">
          <Package className="w-12 h-12 text-[#C9C6D6] mx-auto mb-3" />
          <p className="text-[#C9C6D6]">No orders found.</p>
        </div>
      ) : (
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(201,198,214,0.14)] text-left">
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Order</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Customer</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Date</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Items</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Total</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-[rgba(201,198,214,0.14)] last:border-0 hover:bg-[#1D2244]/30">
                  <td className="px-5 py-3 text-[#C9C6D6] font-mono text-sm">
                    {order.orderNumber}
                  </td>
                  <td className="px-5 py-3 text-[#C9C6D6] text-sm">
                    {order.user?.email || order.guestEmail}
                  </td>
                  <td className="px-5 py-3 text-[#C9C6D6] text-sm">
                    {formatDate(new Date(order.createdAt))}
                  </td>
                  <td className="px-5 py-3 text-[#C9C6D6] text-sm">
                    {order.items.length}
                  </td>
                  <td className="px-5 py-3 text-[#C9C6D6] font-medium text-sm">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        STATUS_STYLES[order.status] || "bg-[#101329] text-[#C9C6D6]"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors"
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
            <div className="flex items-center justify-center gap-3 py-4 border-t border-[rgba(201,198,214,0.14)]">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm"
              >
                Previous
              </button>
              <span className="text-[#C9C6D6] text-sm">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page === pagination.totalPages}
                className="px-3 py-1.5 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm"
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