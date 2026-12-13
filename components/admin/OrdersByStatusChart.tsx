"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Loader2 } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "#facc15",
  CONFIRMED: "#60a5fa",
  PROCESSING: "#a78bfa",
  SHIPPED: "#22d3ee",
  DELIVERED: "#4ADE80",
  CANCELLED: "#f87171",
  REFUNDED: "#71717a",
};

export default function OrdersByStatusChart() {
  const [data, setData] = useState<{ status: string; count: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics/orders-by-status")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5 h-full flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
      <h2 className="text-[#C9C6D6] font-bold mb-4">Orders by Status</h2>

      {total === 0 ? (
        <p className="text-[#C9C6D6] text-sm text-center py-10">No orders yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#71717a"} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#1D2244",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "11px", color: "#a1a1aa" }}
              iconSize={8}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}