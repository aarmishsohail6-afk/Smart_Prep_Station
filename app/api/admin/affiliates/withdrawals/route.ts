import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse, paginatedResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");

  const [withdrawals, total] = await Promise.all([
    prisma.withdrawalRequest.findMany({
      where: { status: { in: ["REQUESTED", "PROCESSING"] } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { requestedAt: "asc" },
      include: {
        affiliate: { select: { fullName: true, email: true } },
      },
    }),
    prisma.withdrawalRequest.count({
      where: { status: { in: ["REQUESTED", "PROCESSING"] } },
    }),
  ]);

  return paginatedResponse(withdrawals, total, page, limit);
}

export async function PATCH(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return errorResponse("Missing ID", 400);

  try {
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id },
      include: { affiliate: true },
    });

    if (!withdrawal) return errorResponse("Not found", 404);
    if (withdrawal.status === "PAID") return errorResponse("Already paid", 400);

    const updated = await prisma.$transaction(async (tx) => {
      const w = await tx.withdrawalRequest.update({
        where: { id },
        data: { status: "PAID", processedAt: new Date() },
      });

      await tx.affiliate.update({
        where: { id: withdrawal.affiliateId },
        data: { totalWithdrawn: { increment: w.amount } },
      });

      return w;
    });

    // Send email
    const { sendAffiliateWithdrawalPaidEmail } = await import("@/lib/email-templates");
    const bankSnapshot = withdrawal.bankSnapshot as any;

    sendAffiliateWithdrawalPaidEmail({
      to: withdrawal.affiliate.email,
      affiliateName: withdrawal.affiliate.fullName,
      amount: withdrawal.amount,
      bankName: bankSnapshot?.bankName || "Your Bank",
      accountNumber: bankSnapshot?.accountNumber || "",
    }).catch(() => {});

    return successResponse(updated);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

