"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface OrderLite {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { id: string }[];
}

async function load<T>(url: string): Promise<T[] | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    const json = await res.json();
    return json.success && Array.isArray(json.data) ? (json.data as T[]) : [];
  } catch {
    return null;
  }
}

export default function AccountIndex() {
  const [orders, setOrders] = useState<OrderLite[] | null>(null);
  const [wishlist, setWishlist] = useState<number | null>(null);
  const [addresses, setAddresses] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [o, w, a] = await Promise.all([
        load<OrderLite>("/api/account/orders"),
        load<unknown>("/api/account/wishlist"),
        load<unknown>("/api/account/addresses"),
      ]);
      if (!alive) return;
      setOrders(o);
      setWishlist(w ? w.length : null);
      setAddresses(a ? a.length : null);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const latest = orders && orders.length ? orders[0] : null;
  const num = (n: number | null) => (ready ? (n === null ? "–" : n) : "·");

  return (
    <div className="acct-stack">
      <div className="acct-stats">
        <Link href="/account/orders" className="acct-stat">
          <ArrowUpRight className="go" size={20} />
          <span className="n">{num(orders ? orders.length : null)}</span>
          <span className="l">Orders placed</span>
        </Link>
        <Link href="/account/wishlist" className="acct-stat">
          <ArrowUpRight className="go" size={20} />
          <span className="n">{num(wishlist)}</span>
          <span className="l">On your wishlist</span>
        </Link>
        <Link href="/account/addresses" className="acct-stat">
          <ArrowUpRight className="go" size={20} />
          <span className="n">{num(addresses)}</span>
          <span className="l">Saved addresses</span>
        </Link>
      </div>

      <section className="acct-card">
        <p className="acct-sub">Latest order</p>
        {!ready ? (
          <div className="acct-skel" style={{ height: 64 }} />
        ) : latest ? (
          <Link href={`/account/orders/${latest.id}`} className="acct-latest">
            <div>
              <div className="no">{latest.orderNumber}</div>
              <div className="meta">
                {formatDate(new Date(latest.createdAt))} · {latest.items.length} item
                {latest.items.length === 1 ? "" : "s"} · {formatPrice(latest.total)}
              </div>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
              <span className="acct-pill" data-status={latest.status}>{latest.status.toLowerCase()}</span>
              <ArrowRight size={18} />
            </span>
          </Link>
        ) : (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <p style={{ margin: 0, color: "var(--dim)" }}>
              <span className="serif" style={{ fontSize: 22, color: "var(--ink)", fontStyle: "italic" }}>
                Nothing here yet.
              </span>
              <br />
              Your orders will appear on this page once you’ve placed one.
            </p>
            <Link href="/products" className="btn-paper sm">Start browsing</Link>
          </div>
        )}
      </section>

      <section>
        <p className="acct-sub">Jump to</p>
        <div className="acct-quick">
          <Link href="/products">
            <span className="t">Browse the shelves <ArrowUpRight size={18} /></span>
            <span className="d">Past papers, notes and revision booklets.</span>
          </Link>
          <Link href="/track-order">
            <span className="t">Track an order <ArrowUpRight size={18} /></span>
            <span className="d">See where your parcel is right now.</span>
          </Link>
          <Link href="/contact">
            <span className="t">Need a hand? <ArrowUpRight size={18} /></span>
            <span className="d">Talk to us about an order or a product.</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
