"use client";

import { useState, useEffect } from "react";
import { Loader2, Activity, ChevronDown, ChevronUp } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface LogEntry {
  id: string;
  action: string;
  entity: string;
  entityId?: string;
  before?: any;
  after?: any;
  createdAt: string;
  admin: { name?: string; email: string };
}

const ACTION_STYLES: Record<string, string> = {
  CREATE: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  UPDATE: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  DELETE: "bg-red-500/10 text-red-400",
};

function SnapshotToggle({ label, data }: { label: string; data: any }) {
  const [open, setOpen] = useState(false);
  if (!data) return null;

  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-[#C9C6D6] hover:text-[#C9C6D6] text-xs transition-colors"
      >
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        {label}
      </button>
      {open && (
        <pre className="mt-1.5 bg-[#101329] border border-[rgba(201,198,214,0.14)] rounded-lg p-3 text-xs text-[#C9C6D6] overflow-x-auto max-h-40">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}

export default function ActivityLogPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [entityFilter, setEntityFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");

  useEffect(() => {
    fetchLogs();
  }, [page, entityFilter, actionFilter]);

  async function fetchLogs() {
    setIsLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "30",
      ...(entityFilter && { entity: entityFilter }),
      ...(actionFilter && { action: actionFilter }),
    });

    const res = await fetch(`/api/admin/activity-log?${params}`);
    const data = await res.json();
    if (data.success) {
      setLogs(data.data);
      setPagination(data.pagination);
    }
    setIsLoading(false);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#C9C6D6]">Activity Log</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
        >
          <option value="">All Actions</option>
          <option value="CREATE">Create</option>
          <option value="UPDATE">Update</option>
          <option value="DELETE">Delete</option>
        </select>

        <select
          value={entityFilter}
          onChange={(e) => { setEntityFilter(e.target.value); setPage(1); }}
          className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
        >
          <option value="">All Entities</option>
          <option value="Product">Product</option>
          <option value="Category">Category</option>
          <option value="Order">Order</option>
          <option value="Review">Review</option>
          <option value="Coupon">Coupon</option>
          <option value="SiteSettings">Site Settings</option>
          <option value="User">User</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-16 text-center">
          <Activity className="w-12 h-12 text-[#C9C6D6] mx-auto mb-3" />
          <p className="text-[#C9C6D6]">No activity recorded yet.</p>
        </div>
      ) : (
        <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden">
          <div className="divide-y divide-[rgba(201,198,214,0.12)]">
            {logs.map((log) => (
              <div key={log.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        ACTION_STYLES[log.action] || "bg-[#101329] text-[#C9C6D6]"
                      }`}
                    >
                      {log.action}
                    </span>
                    <div>
                      <p className="text-[#C9C6D6] text-sm">
                        <span className="font-medium">{log.entity}</span>
                        {log.entityId && (
                          <span className="text-[#C9C6D6] font-mono text-xs ml-1.5">
                            #{log.entityId.slice(-6)}
                          </span>
                        )}
                      </p>
                      <p className="text-[#C9C6D6] text-xs mt-0.5">
                        by {log.admin.name || log.admin.email}
                      </p>
                    </div>
                  </div>
                  <p className="text-[#C9C6D6] text-xs shrink-0">
                    {formatDate(new Date(log.createdAt))}
                  </p>
                </div>

                <div className="ml-16">
                  <SnapshotToggle label="Before" data={log.before} />
                  <SnapshotToggle label="After" data={log.after} />
                </div>
              </div>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 py-4 border-t border-[rgba(201,198,214,0.14)]">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-2.5 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm"
              >
                Previous
              </button>
              <span className="text-[#C9C6D6] text-sm">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page === pagination.totalPages}
                className="px-3 py-2.5 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm"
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