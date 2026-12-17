"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Loader2, ArrowRight } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  guestEmail?: string;
  user?: { name?: string; email: string };
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-[#9c4a2f]/10 text-[#9c4a2f]",
  CONFIRMED: "bg-[#2a2521]/10 text-[#2a2521]",
  PROCESSING: "bg-[#2a2521]/10 text-[#2a2521]",
  SHIPPED: "bg-cyan-500/10 text-cyan-700",
  DELIVERED: "bg-[#9c4a2f]/10 text-[#9c4a2f]",
  CANCELLED: "bg-red-500/10 text-red-700",
  REFUNDED: "bg-[#f3ede3] text-[#2a2521]",
};

export default function RecentOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics/recent-orders")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setOrders(json.data);
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[#2a2521] font-bold">Recent Orders</h2>
        <Link
          href="/admin/orders"
          className="flex items-center gap-1 text-[#9c4a2f] hover:text-[#453d36] text-xs font-medium transition-colors"
        >
          View All <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-[#9c4a2f] animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <p className="text-[#2a2521] text-sm text-center py-8">No orders yet</p>
      ) : (
        <div className="space-y-2">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/admin/orders/${order.id}`}
              className="flex items-center justify-between p-2.5 hover:bg-[#fbf8f1]/50 rounded-lg transition-colors"
            >
              <div>
                <p className="text-[#2a2521] text-sm font-mono">{order.orderNumber}</p>
                <p className="text-[#2a2521] text-xs">
                  {order.user?.name || order.user?.email || order.guestEmail}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    STATUS_STYLES[order.status] || "bg-[#f3ede3] text-[#2a2521]"
                  }`}
                >
                  {order.status}
                </span>
                <p className="text-[#2a2521] text-sm font-medium">{formatPrice(order.total)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}