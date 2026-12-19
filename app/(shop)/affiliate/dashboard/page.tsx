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
import "@/app/(shop)/marginalia-pages.css";
import "../affiliate.css";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type CommissionStatus = "PENDING" | "CONFIRMED" | "REVERSED" | "PAID";
type WithdrawalStatus = "REQUESTED" | "PROCESSING" | "PAID";
type AffiliateStatus = "ACTIVE" | "SUSPENDED";

interface Commission {
  id: string;
  orderNumber: string;
  productName?: string | null;
  commissionAmount: number;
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

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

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
        toast.success("Withdrawal request submitted successfully");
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
      <div className="sp-page af-dash" aria-busy="true">
        <div className="af-bone" style={{ height: 14, width: 120, marginBottom: 18 }} />
        <div className="af-bone" style={{ height: 52, width: 320, marginBottom: 34 }} />
        <div className="af-stats">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="sp-card af-stat">
              <div className="af-bone" style={{ height: 12, width: 100 }} />
              <div className="af-bone" style={{ height: 32, width: 130 }} />
            </div>
          ))}
        </div>
        <div className="sp-card af-bone" style={{ height: 180, marginBottom: 22 }} />
        <div className="sp-card af-bone" style={{ height: 240 }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="sp-page af-center">
        <div className="sp-card af-err">
          <AlertTriangle className="w-10 h-10" strokeWidth={1.5} />
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="af-btn">Retry</button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // ---------------------------------------------------------------------------
  // Main render
  // ---------------------------------------------------------------------------

  return (
    <div className="sp-page af-dash">
      {/* Header */}
      <div className="af-dash-top">
        <div>
          <p className="sp-eyebrow">Affiliate program</p>
          <h1 className="sp-h1">
            Your <em>dashboard</em>.
          </h1>
          <p className="sp-lead">Welcome back, {session?.user?.name ?? "Affiliate"}.</p>
        </div>
        <div className="af-tools">
          <span className={`af-status ${data.status === "ACTIVE" ? "" : "bad"}`}>
            <i />
            {data.status === "ACTIVE" ? "Active" : "Suspended"}
          </span>
          <button onClick={handleCopy} className="af-btn sm af-code" aria-label="Copy affiliate code">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            Code: {data.affiliateCode}
          </button>
        </div>
      </div>

      {/* Bank details warning */}
      {!data.bankDetailsComplete && (
        <div className="af-note">
          <AlertTriangle className="w-5 h-5" />
          <p>
            Complete your bank details to receive withdrawals. <a href="/affiliate/register">Update now →</a>
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="af-stats">
        <StatCard icon={<DollarSign className="w-4 h-4" />} label="Total earned" value={formatPrice(Math.round(data.totalEarned))} />
        <StatCard icon={<Wallet className="w-4 h-4" />} label="Withdrawable balance" value={formatPrice(Math.round(data.withdrawableBalance))} highlight />
        <StatCard icon={<Clock className="w-4 h-4" />} label="Pending commissions" value={formatPrice(Math.round(data.pendingCommissions))} />
        <StatCard icon={<MousePointer className="w-4 h-4" />} label="Total clicks" value={data.totalClicks.toLocaleString()} />
      </div>

      {/* Withdrawal */}
      <section className="sp-card af-panel af-panel-pad">
        <div className="af-wd">
          <span className="af-ico"><Wallet className="w-4 h-4" strokeWidth={1.6} /></span>
          <h2>Request withdrawal</h2>
        </div>
        <p className="af-wd-p">
          Your current withdrawable balance is <b>{formatPrice(Math.round(data.withdrawableBalance))}</b>.
        </p>
        <div className="af-wd-row">
          <div className="sp-field">
            <div className="af-amt">
              <span>Rs.</span>
              <input
                type="number"
                min={1500}
                max={data.withdrawableBalance}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="Enter amount"
                aria-label="Withdrawal amount"
              />
            </div>
            <p className="af-hint">Minimum withdrawal: Rs. 1500</p>
          </div>
          <button onClick={handleWithdraw} disabled={withdrawing || !amountInput || data.status === "SUSPENDED"} className="af-btn">
            {withdrawing ? "Submitting…" : "Request withdrawal"}
          </button>
        </div>
        {data.status === "SUSPENDED" && (
          <p className="sp-msg" style={{ marginTop: 14 }}>Withdrawals are disabled while your account is suspended.</p>
        )}
      </section>

      {/* Commissions */}
      <section className="sp-card af-panel">
        <div className="af-panel-head">
          <span className="af-ico"><ReceiptText className="w-4 h-4" strokeWidth={1.6} /></span>
          <h2>Recent commissions</h2>
        </div>
        {data.recentCommissions.length === 0 ? (
          <EmptyState message="No commissions yet. Share your affiliate link to start earning." />
        ) : (
          <div className="af-table-wrap">
            <table className="af-table">
              <thead>
                <tr>
                  {["Product", "Order value", "Commission", "Status", "Date"].map((h) => (<th key={h}>{h}</th>))}
                </tr>
              </thead>
              <tbody>
                {data.recentCommissions.map((c) => (
                  <tr key={c.id}>
                    <td>{c.productName || (c.orderNumber ? `#${c.orderNumber}` : "Product")}</td>
                    <td>{formatPrice(Math.round(c.orderValue))}</td>
                    <td className="money accent">{formatPrice(Math.round(c.commissionAmount))}</td>
                    <td><span className={`af-badge ${c.status}`}>{c.status}</span></td>
                    <td className="dim">{formatDate(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Withdrawal history */}
      <section className="sp-card af-panel">
        <div className="af-panel-head">
          <span className="af-ico"><History className="w-4 h-4" strokeWidth={1.6} /></span>
          <h2>Withdrawal history</h2>
        </div>
        {data.withdrawalHistory.length === 0 ? (
          <EmptyState message="No withdrawal requests yet." />
        ) : (
          <div className="af-table-wrap">
            <table className="af-table">
              <thead>
                <tr>
                  {["Amount", "Status", "Requested"].map((h) => (<th key={h}>{h}</th>))}
                </tr>
              </thead>
              <tbody>
                {data.withdrawalHistory.map((w) => (
                  <tr key={w.id}>
                    <td className="money">{formatPrice(w.amount)}</td>
                    <td><span className={`af-badge ${w.status}`}>{w.status}</span></td>
                    <td className="dim">{formatDate(w.requestedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StatCard({ icon, label, value, highlight = false }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`sp-card af-stat ${highlight ? "hi" : ""}`}>
      <p className="cap">{icon}{label}</p>
      <p className="val">{value}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="af-empty">
      <ReceiptText className="w-6 h-6" strokeWidth={1.5} />
      <p>{message}</p>
    </div>
  );
}
