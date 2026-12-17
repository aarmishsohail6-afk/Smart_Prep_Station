"use client";

import { useState, useEffect } from "react";
import { Loader2, Mail, Download, UserCheck, UserX } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Subscriber {
  id: string;
  email: string;
  name?: string;
  isActive: boolean;
  subscribedAt: string;
}

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState("active");
  const [page, setPage] = useState(1);
  const [totalActive, setTotalActive] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    fetchSubscribers();
  }, [status, page]);

  useEffect(() => {
  fetch("/api/admin/newsletter?status=active&limit=1")
    .then((r) => r.json())
    .then((data) => {
      if (data.success) setTotalActive(data.pagination.total);
    });
}, []);

  async function fetchSubscribers() {
    setIsLoading(true);
    const res = await fetch(
      `/api/admin/newsletter?status=${status}&page=${page}&limit=30`
    );
    const data = await res.json();
    if (data.success) {
      setSubscribers(data.data);
      setPagination(data.pagination);
    }
    setIsLoading(false);
  }

  async function handleExport() {
    setIsExporting(true);
    const res = await fetch("/api/admin/newsletter/export");
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `newsletter-subscribers-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    setIsExporting(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-[#2a2521]">Newsletter</h1>
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="flex items-center gap-2 border border-[rgba(42,37,33,0.14)] hover:border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521] font-medium py-2.5 px-5 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-[#9c4a2f]/10 rounded-xl flex items-center justify-center">
            <UserCheck className="w-6 h-6 text-[#9c4a2f]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[#2a2521]">{totalActive}</p>
            <p className="text-[#2a2521] text-sm">Active Subscribers</p>
          </div>
        </div>
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-[#2a2521]/10 rounded-xl flex items-center justify-center">
            <Mail className="w-6 h-6 text-[#2a2521]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[#2a2521]">{pagination?.totalPrice ?? "—"}</p>
            <p className="text-[#2a2521] text-sm">
              {status === "active" ? "Active" : "Inactive"} Shown
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {["active", "inactive"].map((s) => (
          <button
            key={s}
            onClick={() => { setStatus(s); setPage(1); }}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium capitalize transition-colors ${
              status === s
                ? "bg-[#2a2521] text-[#f3ede3]"
                : "bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521]"
            }`}
          >
            {s === "active" ? (
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" /> Active
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <UserX className="w-3.5 h-3.5" /> Unsubscribed
              </span>
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
        </div>
      ) : subscribers.length === 0 ? (
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-16 text-center">
          <Mail className="w-12 h-12 text-[#2a2521] mx-auto mb-3" />
          <p className="text-[#2a2521]">No {status} subscribers.</p>
        </div>
      ) : (
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(42,37,33,0.14)] text-left">
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Email</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Name</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Subscribed</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s.id} className="border-b border-[rgba(42,37,33,0.14)] last:border-0">
                  <td className="px-5 py-3 text-[#2a2521] text-sm">{s.email}</td>
                  <td className="px-5 py-3 text-[#2a2521] text-sm">{s.name || "—"}</td>
                  <td className="px-5 py-3 text-[#2a2521] text-sm">
                    {formatDate(new Date(s.subscribedAt))}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        s.isActive
                          ? "bg-[#9c4a2f]/10 text-[#9c4a2f]"
                          : "bg-[#f3ede3] text-[#2a2521]"
                      }`}
                    >
                      {s.isActive ? "Active" : "Unsubscribed"}
                    </span>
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