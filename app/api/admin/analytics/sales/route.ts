import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") || "30d"; // 30d, 7d, 12m

    let days = 30;
    if (period === "7d") days = 7;
    if (period === "12m") days = 365;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: startDate },
        status: { not: "CANCELLED" },
      },
      select: { total: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });

    // Group by day (or by month if period is 12m)
    const grouped: Record<string, number> = {};

    for (const order of orders) {
      const date = new Date(order.createdAt);
      const key =
        period === "12m"
          ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
          : date.toISOString().slice(0, 10);

      grouped[key] = (grouped[key] || 0) + order.total;
    }

    // Fill in missing days/months with 0
    const result: { date: string; revenue: number }[] = [];

    if (period === "12m") {
      for (let i = 11; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        result.push({ date: key, revenue: grouped[key] || 0 });
      }
    } else {
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        result.push({ date: key, revenue: grouped[key] || 0 });
      }
    }

    return successResponse(result);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
