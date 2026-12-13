import { successResponse, errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

function getMonthRange(monthsAgo: number) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const end = new Date(now.getFullYear(), now.getMonth() - monthsAgo + 1, 1);
  return { start, end };
}

function percentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const thisMonth = getMonthRange(0);
    const lastMonth = getMonthRange(1);

    const [
      thisMonthOrders,
      lastMonthOrders,
      pendingOrdersCount,
      activeCustomersThisMonth,
      activeCustomersLastMonth,
    ] = await Promise.all([
      prisma.order.findMany({
        where: {
          createdAt: { gte: thisMonth.start, lt: thisMonth.end },
          status: { not: "CANCELLED" },
        },
        select: { total: true, userId: true },
      }),
      prisma.order.findMany({
        where: {
          createdAt: { gte: lastMonth.start, lt: lastMonth.end },
          status: { not: "CANCELLED" },
        },
        select: { total: true, userId: true },
      }),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.findMany({
        where: { createdAt: { gte: thisMonth.start, lt: thisMonth.end }, userId: { not: null } },
        select: { userId: true },
        distinct: ["userId"],
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: lastMonth.start, lt: lastMonth.end }, userId: { not: null } },
        select: { userId: true },
        distinct: ["userId"],
      }),
    ]);

    const thisMonthRevenue = thisMonthOrders.reduce((sum, o) => sum + o.total, 0);
    const lastMonthRevenue = lastMonthOrders.reduce((sum, o) => sum + o.total, 0);

    const thisMonthOrderCount = thisMonthOrders.length;
    const lastMonthOrderCount = lastMonthOrders.length;

    const thisMonthActiveCustomers = activeCustomersThisMonth.length;
    const lastMonthActiveCustomers = activeCustomersLastMonth.length;

    return successResponse({
      revenue: {
        value: thisMonthRevenue,
        change: percentChange(thisMonthRevenue, lastMonthRevenue),
      },
      orders: {
        value: thisMonthOrderCount,
        change: percentChange(thisMonthOrderCount, lastMonthOrderCount),
      },
      activeCustomers: {
        value: thisMonthActiveCustomers,
        change: percentChange(thisMonthActiveCustomers, lastMonthActiveCustomers),
      },
      pendingOrders: {
        value: pendingOrdersCount,
      },
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
