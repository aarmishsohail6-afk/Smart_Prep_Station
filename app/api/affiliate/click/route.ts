import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, productId } = body;

    if (!code) return errorResponse("Missing affiliate code", 400);

    const affiliate = await prisma.affiliate.findUnique({
      where: { affiliateCode: code },
      select: { id: true, status: true },
    });

    if (!affiliate || affiliate.status !== "ACTIVE") {
      return errorResponse("Invalid affiliate code", 404);
    }

    // Log the click
    await prisma.affiliateLinkClick.create({
      data: {
        affiliateId: affiliate.id,
        productId: productId || null,
        ipAddress: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || null,
        userAgent: req.headers.get("user-agent") || null,
      },
    });

    return successResponse({ tracked: true });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

