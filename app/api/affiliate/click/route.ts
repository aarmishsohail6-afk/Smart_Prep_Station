import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, productId, slug } = body;

    if (!code) return errorResponse("Missing affiliate code", 400);

    const affiliate = await prisma.affiliate.findUnique({
      where: { affiliateCode: code },
      select: { id: true, status: true },
    });

    if (!affiliate || affiliate.status !== "ACTIVE") {
      return errorResponse("Invalid affiliate code", 404);
    }

    // The tracker sends the product's slug; store the matching product id
    let pid: string | null = productId || null;
    if (!pid && typeof slug === "string" && slug) {
      const prod = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
      pid = prod?.id ?? null;
    }

    // Log the click
    await prisma.affiliateLinkClick.create({
      data: {
        affiliateId: affiliate.id,
        productId: pid,
        ipAddress: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || null,
        userAgent: req.headers.get("user-agent") || null,
      },
    });

    return successResponse({ tracked: true });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

