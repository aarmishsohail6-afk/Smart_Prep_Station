"use client";

import { useState, useEffect } from "react";
import { Loader2, Search, CheckCircle, XCircle, X, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminAffiliatesPage() {
  const [activeTab, setActiveTab] = useState<"affiliates" | "withdrawals">("affiliates");

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#2a2521]">Affiliates Management</h1>
      </div>

      <div className="flex items-center gap-4 border-b border-[rgba(42,37,33,0.14)]">
        <button
          onClick={() => setActiveTab("affiliates")}
          className={`pb-3 text-sm font-medium transition-colors ${
            activeTab === "affiliates"
              ? "text-[#9c4a2f] border-b-2 border-[#9c4a2f]"
              : "text-[#2a2521] hover:text-[#2a2521]"
          }`}
        >
          All Affiliates
        </button>
        <button
          onClick={() => setActiveTab("withdrawals")}
          className={`pb-3 text-sm font-medium transition-colors ${
            activeTab === "withdrawals"
              ? "text-[#9c4a2f] border-b-2 border-[#9c4a2f]"
              : "text-[#2a2521] hover:text-[#2a2521]"
          }`}
        >
          Pending Withdrawals
        </button>
      </div>

      {activeTab === "affiliates" ? <AffiliatesTab /> : <WithdrawalsTab />}
    </div>
  );
}


function AffiliatesTab() {
  const [affiliates, setAffiliates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedAffiliate, setSelectedAffiliate] = useState<any>(null);

  useEffect(() => {
    fetchAffiliates();
  }, [search]);

  async function fetchAffiliates() {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/affiliates?search=${search}`);
      const json = await res.json();
      if (json.success) setAffiliates(json.data);
    } finally {
      setIsLoading(false);
    }
  }

  async function toggleStatus(id: string, currentStatus: string) {
    const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const res = await fetch('/api/admin/affiliates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Affiliate marked as ${newStatus}`);
        setAffiliates(affiliates.map((a) => (a.id === id ? { ...a, status: newStatus } : a)));
      } else {
        toast.error(json.error || 'Update failed');
      }
    } catch {
      toast.error('An error occurred');
    }
  }

  async function openDetails(id: string) {
    setSelectedAffiliate({ id, isLoading: true });
    try {
      const res = await fetch(`/api/admin/affiliates/${id}`);
      const json = await res.json();
      if (json.success) {
        setSelectedAffiliate(json.data);
      } else {
        toast.error(json.error || 'Failed to fetch details');
        setSelectedAffiliate(null);
      }
    } catch {
      toast.error('An error occurred');
      setSelectedAffiliate(null);
    }
  }

  return (
    <>
      <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-[rgba(42,37,33,0.14)]">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2a2521]" />
            <input
              type="text"
              placeholder="Search name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#f3ede3] border border-[rgba(42,37,33,0.14)] rounded-xl pl-10 pr-4 py-2 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#f3ede3]/50">
                <th className="px-5 py-4 text-[#2a2521] font-medium">Affiliate</th>
                <th className="px-5 py-4 text-[#2a2521] font-medium">Code</th>
                <th className="px-5 py-4 text-[#2a2521] font-medium">Status</th>
                <th className="px-5 py-4 text-[#2a2521] font-medium">Earned / Bal</th>
                <th className="px-5 py-4 text-[#2a2521] font-medium">Stats</th>
                <th className="px-5 py-4 text-[#2a2521] font-medium">Joined</th>
                <th className="px-5 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(42,37,33,0.10)]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center"><Loader2 className="w-6 h-6 animate-spin text-[#9c4a2f] mx-auto" /></td>
                </tr>
              ) : affiliates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-[#2a2521]">No affiliates found.</td>
                </tr>
              ) : (
                affiliates.map((a) => (
                  <tr key={a.id}>
                    <td className="px-5 py-4">
                      <p className="text-[#2a2521] font-medium">{a.fullName}</p>
                      <p className="text-[#2a2521] text-xs">{a.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="bg-[#9c4a2f]/10 text-[#9c4a2f] font-mono text-xs px-2 py-1 rounded">{a.affiliateCode}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${
                        a.status === 'ACTIVE' ? 'bg-[#9c4a2f]/10 text-[#9c4a2f]' : 'bg-red-400/10 text-red-700'
                      }`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-[#2a2521]">{formatPrice(a.totalEarned)}</p>
                      <p className="text-[#9c4a2f] text-xs font-bold">{formatPrice(a.withdrawableBalance)}</p>
                    </td>
                    <td className="px-5 py-4 text-[#2a2521] text-xs">
                      {a._count.clicks} clicks<br/>{a._count.commissions} orders
                    </td>
                    <td className="px-5 py-4 text-[#2a2521] text-xs">
                      {new Date(a.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openDetails(a.id)}
                          className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium text-[#f3ede3] bg-[#2a2521] hover:bg-[#453d36] transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Full Details
                        </button>
                        <button
                          onClick={() => toggleStatus(a.id, a.status)}
                          className="text-xs font-medium px-3 py-2.5 rounded-lg border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:bg-[rgba(255,255,255,0.05)] transition-colors"
                        >
                          Toggle Status
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedAffiliate && (
        <div className="fixed inset-0 bg-[#f3ede3]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#f3ede3] border border-[rgba(42,37,33,0.14)] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-[rgba(42,37,33,0.14)] bg-[#f3ede3]">
              <h2 className="text-lg font-bold text-[#2a2521]">
                Affiliate Details: {selectedAffiliate.fullName || 'Loading...'}
              </h2>
              <button
                onClick={() => setSelectedAffiliate(null)}
                className="text-[#2a2521] hover:text-[#2a2521] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {selectedAffiliate.isLoading ? (
                <div className="flex items-center justify-center h-40">
                  <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-[#fbf8f1] rounded-xl p-4">
                      <p className="text-xs text-[#2a2521] mb-1">Total Earned</p>
                      <p className="text-lg font-bold text-[#2a2521]">{formatPrice(selectedAffiliate.totalEarned)}</p>
                    </div>
                    <div className="bg-[#fbf8f1] rounded-xl p-4">
                      <p className="text-xs text-[#2a2521] mb-1">Withdrawable</p>
                      <p className="text-lg font-bold text-[#9c4a2f]">{formatPrice(selectedAffiliate.withdrawableBalance)}</p>
                    </div>
                    <div className="bg-[#fbf8f1] rounded-xl p-4">
                      <p className="text-xs text-[#2a2521] mb-1">Total Clicks</p>
                      <p className="text-lg font-bold text-[#2a2521]">{selectedAffiliate.clicks?.length || 0}</p>
                    </div>
                    <div className="bg-[#fbf8f1] rounded-xl p-4">
                      <p className="text-xs text-[#2a2521] mb-1">Total Orders</p>
                      <p className="text-lg font-bold text-[#2a2521]">{selectedAffiliate.commissions?.length || 0}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[#2a2521] font-semibold mb-3">Commission History</h3>
                    <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-xl overflow-hidden">
                      <div className="overflow-x-auto w-full">
                        <table className="w-full text-left text-sm">
                        <thead className="bg-[#f3ede3]">
                          <tr>
                            <th className="px-4 py-3 text-[#2a2521] font-medium">Order</th>
                            <th className="px-4 py-3 text-[#2a2521] font-medium">Product</th>
                            <th className="px-4 py-3 text-[#2a2521] font-medium">Amount</th>
                            <th className="px-4 py-3 text-[#2a2521] font-medium">Status</th>
                            <th className="px-4 py-3 text-[#2a2521] font-medium">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[rgba(42,37,33,0.10)]">
                          {selectedAffiliate.commissions?.length === 0 ? (
                            <tr><td colSpan={5} className="px-4 py-4 text-center text-[#2a2521]">No commissions yet</td></tr>
                          ) : (
                            selectedAffiliate.commissions?.map((c: any) => (
                              <tr key={c.id}>
                                <td className="px-4 py-3 text-[#2a2521]">#{c.order?.orderNumber || 'Unknown'}</td>
                                <td className="px-4 py-3 text-[#2a2521] truncate max-w-[200px]">{c.productName || 'General Store'}</td>
                                <td className="px-4 py-3 text-[#9c4a2f] font-bold">{formatPrice(c.commissionAmount)}</td>
                                <td className="px-4 py-3">
                                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${
                                    c.status === 'PAID' ? 'bg-[#9c4a2f]/10 text-[#9c4a2f]' : 
                                    c.status === 'CONFIRMED' ? 'bg-[#2a2521]/10 text-[#2a2521]' :
                                    c.status === 'REVERSED' ? 'bg-red-400/10 text-red-700' :
                                    'bg-[#9c4a2f]/10 text-[#9c4a2f]'
                                  }`}>{c.status}</span>
                                </td>
                                <td className="px-4 py-3 text-[#2a2521] text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                      </div>
                    </div>
                  </div>
                </>
              )
            }
            </div>
          </div>
        </div>
      )}
    </>
  );
}


function WithdrawalsTab() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  async function fetchWithdrawals() {
    try {
      const res = await fetch("/api/admin/affiliates/withdrawals");
      const json = await res.json();
      if (json.success) setWithdrawals(json.data);
    } finally {
      setIsLoading(false);
    }
  }

  async function markPaid(id: string) {
    if (!confirm("Are you sure you have transferred these funds to the affiliate?")) return;

    try {
      const res = await fetch(`/api/admin/affiliates/withdrawals?id=${id}`, { method: "PATCH" });
      const json = await res.json();
      if (json.success) {
        toast.success("Withdrawal marked as paid");
        setWithdrawals(withdrawals.filter((w) => w.id !== id));
      } else {
        toast.error(json.error || "Update failed");
      }
    } catch {
      toast.error("An error occurred");
    }
  }

  return (
    <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#f3ede3]/50">
              <th className="px-5 py-4 text-[#2a2521] font-medium">Affiliate</th>
              <th className="px-5 py-4 text-[#2a2521] font-medium">Amount</th>
              <th className="px-5 py-4 text-[#2a2521] font-medium">Bank Details</th>
              <th className="px-5 py-4 text-[#2a2521] font-medium">Requested</th>
              <th className="px-5 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(42,37,33,0.10)]">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center"><Loader2 className="w-6 h-6 animate-spin text-[#9c4a2f] mx-auto" /></td>
              </tr>
            ) : withdrawals.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-[#2a2521]">No pending withdrawals.</td>
              </tr>
            ) : (
              withdrawals.map((w) => (
                <tr key={w.id}>
                  <td className="px-5 py-4">
                    <p className="text-[#2a2521] font-medium">{w.affiliate?.fullName}</p>
                    <p className="text-[#2a2521] text-xs">{w.affiliate?.email}</p>
                  </td>
                  <td className="px-5 py-4 text-[#9c4a2f] font-bold text-lg">
                    {formatPrice(w.amount)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-xs space-y-0.5">
                      <p className="text-[#2a2521]">{w.bankSnapshot?.bankAccountName}</p>
                      <p className="text-[#2a2521]">{w.bankSnapshot?.bankName}</p>
                      <p className="text-[#2a2521] font-mono">{w.bankSnapshot?.accountNumber}</p>
                      {w.bankSnapshot?.iban && <p className="text-[#2a2521] font-mono">IBAN: {w.bankSnapshot.iban}</p>}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[#2a2521] text-xs">
                    {new Date(w.requestedAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => markPaid(w.id)}
                      className="bg-[#2a2521] hover:bg-[#453d36] text-[#f3ede3] font-bold px-4 py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 ml-auto"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Mark as Paid
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

