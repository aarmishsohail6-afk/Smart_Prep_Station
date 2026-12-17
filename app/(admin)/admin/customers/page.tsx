"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Loader2, Users, ChevronRight, Ban, CheckCircle2 } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface Customer {
  id: string;
  name?: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  ordersCount: number;
  totalSpent: number;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchCustomers();
  }, [page]);

  async function fetchCustomers() {
    setIsLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "20",
      ...(search && { search }),
      ...(dateFrom && { dateFrom }),
      ...(dateTo && { dateTo }),
    });

    const res = await fetch(`/api/admin/customers?${params}`);
    const data = await res.json();
    if (data.success) {
      setCustomers(data.data);
      setPagination(data.pagination);
    }
    setIsLoading(false);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#2a2521]">Customers</h1>

      <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-4">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2a2521]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg pl-10 pr-4 py-2.5 text-[#2a2521] placeholder-[#7b7166]/50 text-sm focus:outline-none focus:border-[#9c4a2f]"
            />
          </div>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f]"
          />
          <input
            type="date"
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
        </form>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
        </div>
      ) : customers.length === 0 ? (
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-16 text-center">
          <Users className="w-12 h-12 text-[#2a2521] mx-auto mb-3" />
          <p className="text-[#2a2521]">No customers found.</p>
        </div>
      ) : (
        <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(42,37,33,0.14)] text-left">
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Name</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Email</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Orders</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Total Spent</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Joined</th>
                <th className="px-5 py-3 text-[#2a2521] text-xs font-medium uppercase">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-[rgba(42,37,33,0.14)] last:border-0 hover:bg-[#fbf8f1]/30">
                  <td className="px-5 py-3 text-[#2a2521] text-sm">{c.name || "—"}</td>
                  <td className="px-5 py-3 text-[#2a2521] text-sm">{c.email}</td>
                  <td className="px-5 py-3 text-[#2a2521] text-sm">{c.ordersCount}</td>
                  <td className="px-5 py-3 text-[#2a2521] font-medium text-sm">
                    {formatPrice(c.totalSpent)}
                  </td>
                  <td className="px-5 py-3 text-[#2a2521] text-sm">
                    {formatDate(new Date(c.createdAt))}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full w-fit ${
                        c.isActive
                          ? "bg-[#9c4a2f]/10 text-[#9c4a2f]"
                          : "bg-red-500/10 text-red-700"
                      }`}
                    >
                      {c.isActive ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Ban className="w-3 h-3" />
                      )}
                      {c.isActive ? "Active" : "Banned"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/customers/${c.id}`}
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
      )}
    </div>
  );
}