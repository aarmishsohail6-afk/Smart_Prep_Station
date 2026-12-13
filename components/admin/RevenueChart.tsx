"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default function RevenueChart() {
  const [data, setData] = useState<{ date: string; revenue: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState("30d");

  useEffect(() => {
    fetchData();
  }, [period]);

  async function fetchData() {
    setIsLoading(true);
    const res = await fetch(`/api/admin/analytics/sales?period=${period}`);
    const json = await res.json();
    if (json.success) setData(json.data);
    setIsLoading(false);
  }

  function formatLabel(date: string) {
    if (period === "12m") {
      const [y, m] = date.split("-");
      return new Date(parseInt(y), parseInt(m) - 1).toLocaleDateString("en-US", { month: "short" });
    }
    return new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "short" });
  }

  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[#C9C6D6] font-bold">Revenue</h2>
        <div className="flex gap-1">
          {[
            { key: "7d", label: "7D" },
            { key: "30d", label: "30D" },
            { key: "12m", label: "12M" },
          ].map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                period === p.key
                  ? "bg-[#C8FF1F] text-[#161A35]"
                  : "bg-[#1D2244] text-[#C9C6D6] hover:text-[#C9C6D6]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-[#C8FF1F] animate-spin" />
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C8FF1F" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#C8FF1F" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatLabel}
              stroke="#71717a"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              minTickGap={20}
            />
            <YAxis
              stroke="#71717a"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v / 1000}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1D2244",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              labelFormatter={formatLabel}
              formatter={(value: number) => [formatPrice(value), "Revenue"]}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#C8FF1F"
              strokeWidth={2}
              fill="url(#revenueGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}