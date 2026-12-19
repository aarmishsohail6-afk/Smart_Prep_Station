"use client";

import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Loader2, ShoppingCart, Send, CheckCircle2 } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface AbandonedCart {
  id: string;
  email: string;
  totalValue: number;
  itemsCount: number;
  items: { name: string; quantity: number; price: number }[];
  createdAt: string;
  updatedAt: string;
}

export default function AbandonedCartsPage() {
  const [carts, setCarts] = useState<AbandonedCart[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchCarts();
  }, [page]);

  async function fetchCarts() {
    setIsLoading(true);
    const res = await fetch(`/api/admin/abandoned-carts?page=${page}&limit=20`);
    const data = await res.json();
    if (data.success) {
      setCarts(data.data);
      setPagination(data.pagination);
    }
    setIsLoading(false);
  }

  async function sendReminder(id: string) {
    setSendingId(id);
    const res = await fetch(`/api/admin/abandoned-carts/${id}/remind`, {
      method: "POST",
    });
    const data = await res.json();
    if (res.ok) {
      setSentIds((prev) => new Set(prev).add(id));
    } else {
      toast.error(data.error || "Failed to send reminder");
    }
    setSendingId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#2a2521]">Abandoned Carts</h1>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
        </div>
      ) : carts.length === 0 ? (
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-16 text-center">
          <ShoppingCart className="w-12 h-12 text-[#2a2521] mx-auto mb-3" />
          <p className="text-[#2a2521]">No abandoned carts right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {carts.map((cart) => (
            <div
              key={cart.id}
              className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5"
            >
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <p className="text-[#2a2521] font-medium">{cart.email}</p>
                  <p className="text-[#2a2521] text-xs mt-0.5">
                    {cart.itemsCount} item{cart.itemsCount !== 1 ? "s" : ""} •
                    Last activity {formatDate(new Date(cart.updatedAt))}
                  </p>

                  {/* Items preview */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {cart.items.slice(0, 3).map((item, i) => (
                      <div
                        key={i}
                        className="bg-[#fbf8f1] rounded-lg px-3 py-2.5 text-xs text-[#2a2521]"
                      >
                        {item.name} ×{item.quantity}
                      </div>
                    ))}
                    {cart.items.length > 3 && (
                      <div className="bg-[#fbf8f1] rounded-lg px-3 py-2.5 text-xs text-[#2a2521]">
                        +{cart.items.length - 3} more
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-[#2a2521] font-bold">
                      {formatPrice(cart.totalValue)}
                    </p>
                    <p className="text-[#2a2521] text-xs">Cart value</p>
                  </div>

                  <button
                    onClick={() => sendReminder(cart.id)}
                    disabled={sendingId === cart.id || sentIds.has(cart.id)}
                    className={`flex items-center gap-2 font-medium py-2.5 px-4 rounded-xl text-sm transition-colors disabled:opacity-50 ${
                      sentIds.has(cart.id)
                        ? "bg-[#9c4a2f]/10 text-[#9c4a2f]"
                        : "bg-[#fbf8f1] hover:bg-[#f3ede3] text-[#2a2521]"
                    }`}
                  >
                    {sendingId === cart.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : sentIds.has(cart.id) ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    {sentIds.has(cart.id) ? "Sent!" : "Send Reminder"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-2.5 rounded-lg border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521] disabled:opacity-40 text-sm"
          >
            Previous
          </button>
          <span className="text-[#2a2521] text-sm">
            Page {page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page === pagination.totalPages}
            className="px-3 py-2.5 rounded-lg border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521] disabled:opacity-40 text-sm"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}