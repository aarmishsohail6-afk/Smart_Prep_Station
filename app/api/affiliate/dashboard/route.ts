export const dynamic = 'force-dynamic';
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return errorResponse("Unauthorized", 401);

  try {
    const affiliate = await prisma.affiliate.findUnique({
      where: { userId: session.user.id },
      include: {
        commissions: {
          orderBy: { createdAt: "desc" },
          take: 20,
          include: {
            order: { select: { orderNumber: true, createdAt: true, items: { select: { productName: true } } } },
          },
        },
        withdrawals: {
          orderBy: { requestedAt: "desc" },
          take: 10,
        },
        _count: { select: { clicks: true } },
      },
    });

    if (!affiliate) return errorResponse("Not an affiliate", 404);

    const pendingCommissions = affiliate.commissions
      .filter((c) => c.status === "PENDING")
      .reduce((sum, c) => sum + c.commissionAmount, 0);

    return successResponse({
      affiliateCode: affiliate.affiliateCode,
      status: affiliate.status,
      fullName: affiliate.fullName,
      email: affiliate.email,
      bankDetailsComplete: affiliate.bankDetailsComplete,
      totalEarned: Math.round(affiliate.totalEarned),
      totalWithdrawn: Math.round(affiliate.totalWithdrawn),
      withdrawableBalance: Math.round(affiliate.withdrawableBalance),
      pendingCommissions: Math.round(pendingCommissions),
      totalClicks: affiliate._count.clicks,
            recentCommissions: affiliate.commissions.map(c => ({
          id: c.id,
          productName: (c as any).productName || c.order?.items?.[0]?.productName || `Order #${c.order?.orderNumber || ''}`,
          orderValue: Math.round(c.orderValue),
          commissionAmount: Math.round(c.commissionAmount),
        status: c.status,
        createdAt: c.createdAt
      })),
      withdrawalHistory: affiliate.withdrawals,
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

