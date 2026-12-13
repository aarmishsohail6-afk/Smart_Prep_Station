import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";
import { z } from "zod";

const bankSchema = z.object({
  bankAccountName: z.string().min(2, "Account name is required"),
  bankName: z.string().min(2, "Bank name is required"),
  accountNumber: z.string().min(4, "Account number is required"),
  iban: z.string().optional(),
});

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return errorResponse("Unauthorized", 401);

  try {
    const body = await req.json();
    const result = bankSchema.safeParse(body);

    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const affiliate = await prisma.affiliate.findUnique({
      where: { userId: session.user.id },
    });

    if (!affiliate) return errorResponse("Not an affiliate", 404);

    const updated = await prisma.affiliate.update({
      where: { userId: session.user.id },
      data: {
        ...result.data,
        bankDetailsComplete: true,
      },
    });

    return successResponse({ bankDetailsComplete: updated.bankDetailsComplete });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

