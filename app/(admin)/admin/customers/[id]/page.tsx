"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  User,
  Mail,
  Phone,
  MapPin,
  Package,
  Ban,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  isDefault: boolean;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { id: string }[];
}

interface CustomerDetail {
  id: string;
  name?: string;
  email: string;
  phone?: string;
  isActive: boolean;
  emailVerified?: string;
  createdAt: string;
  addresses: Address[];
  orders: Order[];
  totalSpent: number;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CONFIRMED: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  PROCESSING: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  SHIPPED: "bg-cyan-500/10 text-cyan-400",
  DELIVERED: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CANCELLED: "bg-red-500/10 text-red-400",
  REFUNDED: "bg-[#101329] text-[#C9C6D6]",
};

export default function AdminCustomerDetailPage() {
  const params = useParams();
  const customerId = params.id as string;

  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    fetchCustomer();
  }, []);

  async function fetchCustomer() {
    setIsLoading(true);
    const res = await fetch(`/api/admin/customers/${customerId}`);
    const data = await res.json();
    if (data.success) setCustomer(data.data);
    setIsLoading(false);
  }

  async function toggleBan() {
    if (!customer) return;

    const action = customer.isActive ? "ban" : "unban";
    if (!confirm(`Are you sure you want to ${action} this customer?`)) return;

    setIsToggling(true);
    await fetch(`/api/admin/customers/${customerId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !customer.isActive }),
    });
    await fetchCustomer();
    setIsToggling(false);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  if (!customer) {
    return <p className="text-[#C9C6D6]">Customer not found.</p>;
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-2 text-[#C9C6D6] hover:text-[#C9C6D6] text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Customers
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#C8FF1F]/10 rounded-full flex items-center justify-center">
            <span className="text-[#C8FF1F] font-bold text-xl">
              {customer.name?.[0] || customer.email[0].toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#C9C6D6]">{customer.name || "Unnamed Customer"}</h1>
            <p className="text-[#C9C6D6] text-sm">
              Joined {formatDate(new Date(customer.createdAt))}
            </p>
          </div>
        </div>

        <button
          onClick={toggleBan}
          disabled={isToggling}
          className={`flex items-center gap-2 font-medium py-2.5 px-5 rounded-xl text-sm transition-colors disabled:opacity-50 ${
            customer.isActive
              ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
              : "bg-[#C8FF1F]/10 text-[#C8FF1F] hover:bg-[#C8FF1F]/10"
          }`}
        >
          {isToggling ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : customer.isActive ? (
            <Ban className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          {customer.isActive ? "Ban Customer" : "Unban Customer"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order History */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-4 h-4 text-[#C8FF1F]" />
              <h2 className="text-[#C9C6D6] font-bold text-sm">
                Order History ({customer.orders.length})
              </h2>
            </div>

            {customer.orders.length === 0 ? (
              <p className="text-[#C9C6D6] text-sm text-center py-8">No orders yet</p>
            ) : (
              <div className="space-y-2">
                {customer.orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/admin/orders/${order.id}`}
                    className="flex items-center justify-between p-3 bg-[#1D2244]/50 hover:bg-[#1D2244] rounded-lg transition-colors"
                  >
                    <div>
                      <p className="text-[#C9C6D6] text-sm font-mono">{order.orderNumber}</p>
                      <p className="text-[#C9C6D6] text-xs">
                        {formatDate(new Date(order.createdAt))} • {order.items.length} items
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          STATUS_STYLES[order.status] || "bg-[#101329] text-[#C9C6D6]"
                        }`}
                      >
                        {order.status}
                      </span>
                      <p className="text-[#C9C6D6] text-sm font-medium">
                        {formatPrice(order.total)}
                      </p>
                      <ChevronRight className="w-4 h-4 text-[#C9C6D6]" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Info */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <h2 className="text-[#C9C6D6] font-bold text-sm mb-3">Contact Info</h2>
            <p className="text-[#C9C6D6] text-sm flex items-center gap-1.5 mb-2">
              <Mail className="w-3.5 h-3.5" /> {customer.email}
            </p>
            {customer.phone && (
              <p className="text-[#C9C6D6] text-sm flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> {customer.phone}
              </p>
            )}
          </div>

          {/* Stats */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <h2 className="text-[#C9C6D6] font-bold text-sm mb-3">Lifetime Stats</h2>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[#C9C6D6] text-sm">Total Orders</span>
              <span className="text-[#C9C6D6] font-medium text-sm">{customer.orders.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#C9C6D6] text-sm">Total Spent</span>
              <span className="text-[#C8FF1F] font-bold text-sm">
                {formatPrice(customer.totalSpent)}
              </span>
            </div>
          </div>

          {/* Addresses */}
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-[#C8FF1F]" />
              <h2 className="text-[#C9C6D6] font-bold text-sm">
                Addresses ({customer.addresses.length})
              </h2>
            </div>

            {customer.addresses.length === 0 ? (
              <p className="text-[#C9C6D6] text-sm">No saved addresses</p>
            ) : (
              <div className="space-y-3">
                {customer.addresses.map((addr) => (
                  <div key={addr.id} className="p-3 bg-[#1D2244]/50 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[#C9C6D6] text-sm font-medium">{addr.fullName}</p>
                      {addr.isDefault && (
                        <span className="text-xs text-[#C8FF1F] bg-[#C8FF1F]/10 px-2 py-0.5 rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-[#C9C6D6] text-xs leading-relaxed">
                      {addr.address}, {addr.city}, {addr.country} - {addr.postalCode}
                    </p>
                    <p className="text-[#C9C6D6] text-xs mt-1">{addr.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}