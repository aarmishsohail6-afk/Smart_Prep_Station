import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return errorResponse("Unauthorized", 401);
  }

  const { searchParams } = new URL(req.url);
  const productSlug = searchParams.get("slug");

  const affiliate = await prisma.affiliate.findUnique({
    where: { userId: session.user.id },
    select: { affiliateCode: true, status: true },
  });

  if (!affiliate) return errorResponse("Not an affiliate", 404);
  if (affiliate.status !== "ACTIVE") return errorResponse("Affiliate account is suspended", 403);

  if (!productSlug) return errorResponse("Missing product slug", 400);

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  // Opens the product's book in the catalogue; the code is fixed per affiliate
  const link = `${baseUrl}/products?open=${encodeURIComponent(productSlug)}&ref=${affiliate.affiliateCode}`;

  return successResponse({ link, code: affiliate.affiliateCode });
}

