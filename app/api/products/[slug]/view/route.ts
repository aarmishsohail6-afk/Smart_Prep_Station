import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    await prisma.product.update({
      where: { slug: params.slug },
      data: { viewCount: { increment: 1 } },
    });
    return successResponse({ message: "View tracked" });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
