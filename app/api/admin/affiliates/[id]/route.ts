import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const affiliate = await prisma.affiliate.findUnique({
    where: { id: params.id },
    include: {
      commissions: {
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
            select: { orderNumber: true }
          }
        }
      },
      clicks: {
        orderBy: { clickedAt: 'desc' },
        take: 100
      }
    }
  });

  if (!affiliate) {
    return errorResponse("Affiliate not found", 404);
  }

  return successResponse(affiliate);
}
