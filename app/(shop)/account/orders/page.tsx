"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Package, ChevronRight, ArrowRight } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { id: string }[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/account/orders")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setOrders(data.data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="acct-orders">
        {[0, 1, 2].map((i) => (
          <div key={i} className="acct-skel" style={{ height: 82 }} />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <section className="acct-card acct-empty">
        <div className="badge-ic"><Package size={34} /></div>
        <h3>
          No orders <em>yet.</em>
        </h3>
        <p>When you place an order, it will appear here, ready to track.</p>
        <Link href="/products" className="btn-paper">
          Start shopping <ArrowRight size={16} />
        </Link>
      </section>
    );
  }

  return (
    <div className="acct-orders">
      {orders.map((order, i) => (
        <Link
          key={order.id}
          href={`/account/orders/${order.id}`}
          className="acct-order acct-in"
          style={{ ["--d" as string]: Math.min(i, 8) }}
        >
          <span className="ico"><Package size={20} /></span>
          <div>
            <div className="no">{order.orderNumber}</div>
            <div className="meta">
              {formatDate(new Date(order.createdAt))} · {order.items.length} item
              {order.items.length > 1 ? "s" : ""}
            </div>
          </div>
          <span className="st acct-pill" data-status={order.status}>{order.status.toLowerCase()}</span>
          <span className="amt">{formatPrice(order.total)}</span>
          <ChevronRight size={18} className="chev" />
        </Link>
      ))}
    </div>
  );
}
