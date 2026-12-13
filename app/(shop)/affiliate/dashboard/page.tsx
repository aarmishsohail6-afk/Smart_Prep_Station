"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  DollarSign,
  Wallet,
  Clock,
  MousePointer,
  Copy,
  Check,
  AlertTriangle,
  ReceiptText,
  History,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type CommissionStatus = "PENDING" | "CONFIRMED" | "REVERSED" | "PAID";
type WithdrawalStatus = "REQUESTED" | "PROCESSING" | "PAID";
type AffiliateStatus = "ACTIVE" | "SUSPENDED";

interface Commission {
  id: string;
  orderNumber: string;
  orderValue: number;
  commission: number;
  status: CommissionStatus;
  createdAt: string;
}

interface Withdrawal {
  id: string;
  amount: number;
  status: WithdrawalStatus;
  requestedAt: string;
}

interface DashboardData {
  affiliateCode: string;
  status: AffiliateStatus;
  totalEarned: number;
  withdrawableBalance: number;
  pendingCommissions: number;
  totalClicks: number;
  bankDetailsComplete: boolean;
  recentCommissions: Commission[];
  withdrawalHistory: Withdrawal[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function commissionStatusBadge(status: CommissionStatus) {
  const map: Record<CommissionStatus, string> = {
    PENDING: "bg-[#C8FF1F]/20 text-[#C8FF1F] border border-[#C8FF1F]/30",
    CONFIRMED: "bg-[#C8FF1F]/10 text-[#C8FF1F] border border-[#C8FF1F]/30",
    REVERSED: "bg-red-500/20 text-red-300 border border-red-500/30",
    PAID: "bg-[#C9C6D6]/20 text-[#C9C6D6] border border-[#C9C6D6]/30",
  };
  return map[status] ?? "bg-[#1D2244]/10 text-[#C9C6D6]";
}

function withdrawalStatusBadge(status: WithdrawalStatus) {
  const map: Record<WithdrawalStatus, string> = {
    REQUESTED: "bg-[#C8FF1F]/20 text-[#C8FF1F] border border-[#C8FF1F]/30",
    PROCESSING: "bg-[#C9C6D6]/20 text-[#C9C6D6] border border-[#C9C6D6]/30",
    PAID: "bg-[#C8FF1F]/10 text-[#C8FF1F] border border-[#C8FF1F]/30",
  };
  return map[status] ?? "bg-[#1D2244]/10 text-[#C9C6D6]";
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ---------------------------------------------------------------------------
// Skeleton loader
// ---------------------------------------------------------------------------

function SkeletonCard() {
  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 animate-pulse">
      <div className="h-4 w-24 bg-[#1D2244]/10 rounded mb-4" />
      <div className="h-8 w-32 bg-[#1D2244]/10 rounded" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function AffiliateDashboardPage() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [amountInput, setAmountInput] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.push("/login");
    }
  }, [sessionStatus, router]);

  // Fetch dashboard data
  useEffect(() => {
    if (sessionStatus !== "authenticated") return;

    async function fetchDashboard() {
      try {
        const res = await fetch("/api/affiliate/dashboard", { cache: "no-store" });

        if (res.status === 404) {
          router.push("/affiliate/register");
          return;
        }

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body?.message ?? "Failed to load dashboard");
        }

        const json = await res.json();
        if (json.success) {
          setData(json.data);
        } else {
          throw new Error(json.error || "Failed to load dashboard");
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [sessionStatus, router]);

  // Copy affiliate code
  const handleCopy = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.affiliateCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Request withdrawal
  const handleWithdraw = async () => {
    const amount = Number(amountInput);
    if (!amount || amount < 1500) {
      toast.error("Minimum withdrawal amount is Rs. 1500");
      return;
    }
    if (data && amount > data.withdrawableBalance) {
      toast.error("Amount exceeds your withdrawable balance");
      return;
    }

    setWithdrawing(true);
    try {
      const res = await fetch("/api/affiliate/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(body?.message ?? "Withdrawal request failed");
      } else {
        toast.success("Withdrawal request submitted successfully!");
        setAmountInput("");
        // Refresh data
        const refreshed = await fetch("/api/affiliate/dashboard", { cache: "no-store" });
        if (refreshed.ok) {
          const rJson = await refreshed.json();
          if (rJson.success) setData(rJson.data);
        }
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setWithdrawing(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Render states
  // ---------------------------------------------------------------------------

  if (sessionStatus === "loading" || loading) {
    return (
      <div className="min-h-screen bg-[#161A35] p-6 md:p-10">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="h-10 w-64 bg-[#1D2244]/10 rounded-xl animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 animate-pulse h-48" />
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 animate-pulse h-64" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#161A35] flex items-center justify-center p-6">
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-8 text-center max-w-sm w-full">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-[#C9C6D6] font-semibold text-lg mb-2">Something went wrong</p>
          <p className="text-[#C9C6D6] text-sm mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-[#C8FF1F] text-[#161A35] font-bold px-6 py-2 rounded-xl text-sm hover:opacity-90 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // ---------------------------------------------------------------------------
  // Main render
  // ---------------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-[#161A35] py-10 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#C9C6D6] tracking-tight">
              Affiliate Dashboard
            </h1>
            <p className="text-[#C9C6D6] text-sm mt-1">
              Welcome back, {session?.user?.name ?? "Affiliate"}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Status badge */}
            {data.status === "ACTIVE" ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#C8FF1F]/10 text-[#C8FF1F] border border-[#C8FF1F]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C8FF1F] inline-block" />
                ACTIVE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" />
                SUSPENDED
              </span>
            )}

            {/* Copy code badge */}
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 bg-[#C8FF1F] text-[#161A35] font-bold text-sm px-4 py-2 rounded-xl hover:opacity-90 transition select-none"
            >
              {copied ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              Code: {data.affiliateCode}
            </button>
          </div>
        </div>

        {/* ── Bank details warning ─────────────────────────────────────── */}
        {!data.bankDetailsComplete && (
          <div className="flex items-center gap-3 bg-[#C8FF1F]/10 border border-[#C8FF1F]/30 rounded-2xl px-5 py-4">
            <AlertTriangle className="w-5 h-5 text-[#C8FF1F] shrink-0" />
            <p className="text-[#C8FF1F] text-sm flex-1">
              Complete your bank details to receive withdrawals.{" "}
              <a
                href="/affiliate/register"
                className="underline underline-offset-2 font-semibold hover:text-[#C8FF1F] transition"
              >
                Update now →
              </a>
            </p>
          </div>
        )}

        {/* ── Stat cards ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Earned */}
          <StatCard
            icon={<DollarSign className="w-5 h-5" />}
            label="Total Earned"
            value={formatPrice(Math.round(data.totalEarned))}
          />

          {/* Withdrawable Balance – yellow highlight */}
          <StatCard
            icon={<Wallet className="w-5 h-5" />}
            label="Withdrawable Balance"
            value={formatPrice(Math.round(data.withdrawableBalance))}
            highlight
          />

          {/* Pending Commissions */}
          <StatCard
            icon={<Clock className="w-5 h-5" />}
            label="Pending Commissions"
            value={formatPrice(Math.round(data.pendingCommissions))}
          />

          {/* Total Clicks */}
          <StatCard
            icon={<MousePointer className="w-5 h-5" />}
            label="Total Clicks"
            value={data.totalClicks.toLocaleString()}
          />
        </div>

        {/* ── Request Withdrawal ──────────────────────────────────────────── */}
        <section className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="w-5 h-5 text-[#C8FF1F]" />
            <h2 className="text-[#C9C6D6] font-semibold text-lg">Request Withdrawal</h2>
          </div>

          <p className="text-[#C9C6D6] text-sm">
            Your current withdrawable balance is{" "}
            <span className="text-[#C8FF1F] font-bold">
              {formatPrice(Math.round(data.withdrawableBalance))}
            </span>
            .
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C9C6D6] text-sm font-medium">
                  Rs.
                </span>
                <input
                  type="number"
                  min={1500}
                  max={data.withdrawableBalance}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-xl pl-10 pr-4 py-3 text-[#C9C6D6] placeholder:text-[#C9C6D6]/50 text-sm focus:outline-none focus:border-[#C8FF1F]/50 transition [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <p className="text-[#C9C6D6] text-xs mt-1.5 ml-1">
                Minimum withdrawal: Rs. 1500
              </p>
            </div>
            <button
              onClick={handleWithdraw}
              disabled={withdrawing || !amountInput || data.status === "SUSPENDED"}
              className="bg-[#C8FF1F] text-[#161A35] font-bold px-6 py-3 rounded-xl text-sm hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap self-start sm:self-auto"
            >
              {withdrawing ? "Submitting…" : "Request Withdrawal"}
            </button>
          </div>

          {data.status === "SUSPENDED" && (
            <p className="text-red-400 text-xs">
              Withdrawals are disabled while your account is suspended.
            </p>
          )}
        </section>

        {/* ── Recent Commissions ──────────────────────────────────────────── */}
        <section className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-5 border-b border-[rgba(201,198,214,0.14)]">
            <ReceiptText className="w-5 h-5 text-[#C8FF1F]" />
            <h2 className="text-[#C9C6D6] font-semibold text-lg">Recent Commissions</h2>
          </div>

          {data.recentCommissions.length === 0 ? (
            <EmptyState message="No commissions yet. Share your affiliate link to start earning!" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[rgba(201,198,214,0.14)]">
                    {["Product", "Order Value", "Commission", "Status", "Date"].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-6 py-3 text-left text-[#C9C6D6] font-medium text-xs uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(201,198,214,0.10)]">
                  {data.recentCommissions.map((c) => (
                    <tr key={c.id} className="hover:bg-[#1D2244]/[0.03] transition">
                      <td className="px-6 py-4 text-[#C9C6D6] font-medium">
                        {c.productName || ((c as any).orderNumber ? `#${(c as any).orderNumber}` : "Product")}
                      </td>
                      <td className="px-6 py-4 text-[#C9C6D6]">
                        {formatPrice(Math.round(c.orderValue))}
                      </td>
                      <td className="px-6 py-4 text-[#C8FF1F] font-semibold">
                        {formatPrice(Math.round(c.commissionAmount))}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${commissionStatusBadge(
                            c.status
                          )}`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#C9C6D6]">
                        {formatDate(c.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ── Withdrawal History ──────────────────────────────────────────── */}
        <section className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-5 border-b border-[rgba(201,198,214,0.14)]">
            <History className="w-5 h-5 text-[#C8FF1F]" />
            <h2 className="text-[#C9C6D6] font-semibold text-lg">Withdrawal History</h2>
          </div>

          {data.withdrawalHistory.length === 0 ? (
            <EmptyState message="No withdrawal requests yet." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[rgba(201,198,214,0.14)]">
                    {["Amount", "Status", "Requested Date"].map((h) => (
                      <th
                        key={h}
                        className="px-6 py-3 text-left text-[#C9C6D6] font-medium text-xs uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(201,198,214,0.10)]">
                  {data.withdrawalHistory.map((w) => (
                    <tr key={w.id} className="hover:bg-[#1D2244]/[0.03] transition">
                      <td className="px-6 py-4 text-[#C9C6D6] font-semibold">
                        {formatPrice(w.amount)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${withdrawalStatusBadge(
                            w.status
                          )}`}
                        >
                          {w.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#C9C6D6]">
                        {formatDate(w.requestedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StatCard({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`relative bg-[#1D2244] border rounded-2xl p-6 flex flex-col gap-3 overflow-hidden transition-all ${
        highlight
          ? "border-[#C8FF1F]/40 shadow-[0_0_20px_rgba(247,255,0,0.08)]"
          : "border-[rgba(201,198,214,0.14)]"
      }`}
    >
      {highlight && (
        <div className="absolute inset-0 bg-[#C8FF1F]/[0.04] pointer-events-none" />
      )}
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          highlight
            ? "bg-[#C8FF1F]/10 text-[#C8FF1F]"
            : "bg-[#1D2244]/10 text-[#C9C6D6]"
        }`}
      >
        {icon}
      </div>
      <div>
        <p className="text-[#C9C6D6] text-xs font-medium uppercase tracking-wider">
          {label}
        </p>
        <p
          className={`text-2xl font-bold mt-1 ${
            highlight ? "text-[#C8FF1F]" : "text-[#C9C6D6]"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <div className="w-12 h-12 rounded-full bg-[#1D2244]/5 flex items-center justify-center mb-3">
        <ReceiptText className="w-6 h-6 text-[#C9C6D6]" />
      </div>
      <p className="text-[#C9C6D6] text-sm">{message}</p>
    </div>
  );
}
