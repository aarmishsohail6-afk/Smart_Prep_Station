"use client";

import { useState, useEffect } from "react";
import StatsCard from "@/components/admin/StatsCard";
import RevenueChart from "@/components/admin/RevenueChart";
import OrdersByStatusChart from "@/components/admin/OrdersByStatusChart";
import TopProductsTable from "@/components/admin/TopProductsTable";
import RecentOrders from "@/components/admin/RecentOrders";
import LowStockAlert from "@/components/admin/LowStockAlert";
import { DollarSign, ShoppingCart, Users, Clock } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Overview {
  revenue: { value: number; change: number };
  orders: { value: number; change: number };
  activeCustomers: { value: number; change: number };
  pendingOrders: { value: number };
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics/overview")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setOverview(json.data);
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Total Revenue (This Month)"
          value={isLoading ? "—" : formatPrice(overview?.revenue.value || 0)}
          change={overview?.revenue.change}
          icon={DollarSign}
          iconColor="text-[#C8FF1F]"
          iconBg="bg-[#C8FF1F]/10"
        />
        <StatsCard
          label="Total Orders"
          value={isLoading ? "—" : (overview?.orders.value || 0).toString()}
          change={overview?.orders.change}
          icon={ShoppingCart}
          iconColor="text-[#C9C6D6]"
          iconBg="bg-[#C9C6D6]/10"
        />
        <StatsCard
          label="Active Customers"
          value={isLoading ? "—" : (overview?.activeCustomers.value || 0).toString()}
          change={overview?.activeCustomers.change}
          icon={Users}
          iconColor="text-[#C9C6D6]"
          iconBg="bg-[#C9C6D6]/10"
        />
        <StatsCard
          label="Pending Orders"
          value={isLoading ? "—" : (overview?.pendingOrders.value || 0).toString()}
          icon={Clock}
          iconColor="text-[#C8FF1F]"
          iconBg="bg-[#C8FF1F]/10"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <OrdersByStatusChart />
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopProductsTable />
        <RecentOrders />
      </div>

      {/* Low Stock */}
      <LowStockAlert />
    </div>
  );
}