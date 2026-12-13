import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return errorResponse("Unauthorized", 401);
  }

  try {
    const affiliate = await prisma.affiliate.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        affiliateCode: true,
        status: true,
        fullName: true,
        email: true,
        totalEarned: true,
        withdrawableBalance: true,
        bankDetailsComplete: true,
        createdAt: true,
      },
    });

    if (!affiliate) {
      return successResponse(null);
    }

    return successResponse(affiliate);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

