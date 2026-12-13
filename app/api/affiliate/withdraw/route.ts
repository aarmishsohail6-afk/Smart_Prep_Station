import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";
import { z } from "zod";

const MIN_PAYOUT = 500; // Rs. 500 minimum

const withdrawSchema = z.object({
  amount: z
    .number()
    .positive("Amount must be positive")
    .min(MIN_PAYOUT, `Minimum withdrawal is Rs. ${MIN_PAYOUT}`),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return errorResponse("Unauthorized", 401);

  try {
    const body = await req.json();
    const result = withdrawSchema.safeParse(body);

    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const { amount } = result.data;

    const affiliate = await prisma.affiliate.findUnique({
      where: { userId: session.user.id },
    });

    if (!affiliate) return errorResponse("Not an affiliate", 404);
    if (affiliate.status !== "ACTIVE") return errorResponse("Your affiliate account is suspended", 403);
    if (!affiliate.bankDetailsComplete) {
      return errorResponse("Please complete your bank details before requesting a withdrawal", 400);
    }
    if (amount > affiliate.withdrawableBalance) {
      return errorResponse(
        `Insufficient balance. Your withdrawable balance is Rs. ${affiliate.withdrawableBalance.toFixed(2)}`,
        400
      );
    }

    // Take a snapshot of bank details at time of request
    const bankSnapshot = {
      bankAccountName: affiliate.bankAccountName,
      bankName: affiliate.bankName,
      accountNumber: affiliate.accountNumber,
      iban: affiliate.iban,
    };

    // Deduct immediately from balance and create request
    const [withdrawal] = await prisma.$transaction([
      prisma.withdrawalRequest.create({
        data: {
          affiliateId: affiliate.id,
          amount,
          status: "REQUESTED",
          bankSnapshot,
        },
      }),
      prisma.affiliate.update({
        where: { id: affiliate.id },
        data: { withdrawableBalance: { decrement: amount } },
      }),
    ]);

    return successResponse(withdrawal, 201);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

