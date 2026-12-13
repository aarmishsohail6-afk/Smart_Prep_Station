"use client";

import { useState, useEffect } from "react";
import { Plus, Loader2, Tag, Trash2, Edit, X } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Coupon {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED" | "FREE_SHIPPING";
  value: number;
  minOrderAmount?: number | null;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  isActive: boolean;
  startsAt?: string | null;
  expiresAt?: string | null;
}

const EMPTY_FORM = {
  code: "",
  type: "PERCENTAGE" as const,
  value: 0,
  minOrderAmount: "",
  maxDiscount: "",
  usageLimit: "",
  
  startsAt: "",
  expiresAt: "",
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCoupons();
  }, []);

  async function fetchCoupons() {
    setIsLoading(true);
    const res = await fetch("/api/admin/coupons");
    const data = await res.json();
    if (data.success) setCoupons(data.data);
    setIsLoading(false);
  }

  function openCreateForm() {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEditForm(coupon: Coupon) {
    setFormData({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrderAmount: coupon.minOrderAmount?.toString() || "",
      maxDiscount: coupon.maxDiscount?.toString() || "",
      usageLimit: coupon.usageLimit?.toString() || "",
      isActive: coupon.isActive,
      startsAt: coupon.startsAt ? coupon.startsAt.slice(0, 10) : "",
      expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : "",
    });
    setEditingId(coupon.id);
    setError("");
    setShowForm(true);
  }

  async function handleSave() {
    setIsSaving(true);
    setError("");

    const payload = {
      code: formData.code,
      type: formData.type,
      value: parseFloat(formData.value),
      minOrderAmount: formData.minOrderAmount ? parseFloat(formData.minOrderAmount) : null,
      maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : null,
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
      isActive: formData.isActive,
      startsAt: formData.startsAt || null,
      expiresAt: formData.expiresAt || null,
    };

    const url = editingId ? `/api/admin/coupons/${editingId}` : "/api/admin/coupons";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (res.ok) {
      setShowForm(false);
      fetchCoupons();
    } else {
      setError(data.error || "Something went wrong");
    }

    setIsSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this coupon?")) return;
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  }

  function getStatusBadge(coupon: Coupon) {
    const now = new Date();
    if (!coupon.isActive) return { label: "Inactive", color: "bg-[#101329] text-[#C9C6D6]" };
    if (coupon.expiresAt && new Date(coupon.expiresAt) < now)
      return { label: "Expired", color: "bg-red-500/10 text-red-400" };
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
      return { label: "Limit Reached", color: "bg-[#C9C6D6]/10 text-[#C9C6D6]" };
    return { label: "Active", color: "bg-[#C8FF1F]/10 text-[#C8FF1F]" };
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#C9C6D6]">Coupons</h1>
        <button
          onClick={openCreateForm}
          className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2.5 px-5 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
        </div>
      ) : coupons.length === 0 ? (
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-16 text-center">
          <Tag className="w-12 h-12 text-[#C9C6D6] mx-auto mb-3" />
          <p className="text-[#C9C6D6]">No coupons yet. Create your first one!</p>
        </div>
      ) : (
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(201,198,214,0.14)] text-left">
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Code</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Type</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Value</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Uses</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Expires</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Status</th>
                <th className="px-5 py-3 text-[#C9C6D6] text-xs font-medium uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => {
                const status = getStatusBadge(coupon);
                return (
                  <tr key={coupon.id} className="border-b border-[rgba(201,198,214,0.14)] last:border-0">
                    <td className="px-5 py-3 text-[#C9C6D6] font-mono text-sm">{coupon.code}</td>
                    <td className="px-5 py-3 text-[#C9C6D6] text-sm">
                      {coupon.type.replace("_", " ")}
                    </td>
                    <td className="px-5 py-3 text-[#C9C6D6] text-sm">
                      {coupon.type === "PERCENTAGE"
                        ? `${coupon.value}%`
                        : coupon.type === "FIXED"
                        ? `Rs. ${coupon.value}`
                        : "â€”"}
                    </td>
                    <td className="px-5 py-3 text-[#C9C6D6] text-sm">
                      {coupon.usedCount}
                      {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}
                    </td>
                    <td className="px-5 py-3 text-[#C9C6D6] text-sm">
                      {coupon.expiresAt ? formatDate(new Date(coupon.expiresAt)) : "Never"}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditForm(coupon)}
                          className="text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(coupon.id)}
                          className="text-[#C9C6D6] hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-[#161A35]/85 z-50 flex items-center justify-center p-4">
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#C9C6D6]">
                {editingId ? "Edit Coupon" : "Create Coupon"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg mb-4">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#C9C6D6] mb-1">Coupon Code</label>
                <input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="WELCOME10"
                  className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 text-sm focus:outline-none focus:border-[#C8FF1F]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#C9C6D6] mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
                >
                  <option value="PERCENTAGE">Percentage Off</option>
                  <option value="FIXED">Fixed Amount Off</option>
                  <option value="FREE_SHIPPING">Free Shipping</option>
                </select>
              </div>

              {formData.type !== "FREE_SHIPPING" && (
                <div>
                  <label className="block text-xs text-[#C9C6D6] mb-1">
                    {formData.type === "PERCENTAGE" ? "Percentage (%)" : "Amount (Rs.)"}
                  </label>
                  <input
                    type="number"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#C9C6D6] mb-1">Min Order Amount</label>
                  <input
                    type="number"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                    placeholder="Optional"
                    className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 text-sm focus:outline-none focus:border-[#C8FF1F]"
                  />
                </div>
                {formData.type === "PERCENTAGE" && (
                  <div>
                    <label className="block text-xs text-[#C9C6D6] mb-1">Max Discount</label>
                    <input
                      type="number"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      placeholder="Optional"
                      className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 text-sm focus:outline-none focus:border-[#C8FF1F]"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#C9C6D6] mb-1">Usage Limit</label>
                <input
                  type="number"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                  placeholder="Unlimited"
                  className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 text-sm focus:outline-none focus:border-[#C8FF1F]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#C9C6D6] mb-1">Starts At</label>
                  <input
                    type="date"
                    value={formData.startsAt}
                    onChange={(e) => setFormData({ ...formData, startsAt: e.target.value })}
                    className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#C9C6D6] mb-1">Expires At</label>
                  <input
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                    className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#1D2244] text-[#C8FF1F]"
                />
                <span className="text-[#C9C6D6] text-sm">Active</span>
              </label>
            </div>

            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-3 rounded-xl text-sm transition-colors"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {editingId ? "Update Coupon" : "Create Coupon"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}