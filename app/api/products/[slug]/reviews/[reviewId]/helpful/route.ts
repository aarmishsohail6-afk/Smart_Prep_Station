import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(
  req: Request,
  { params }: { params: { reviewId: string } }
) {
  try {
    const review = await prisma.review.update({
      where: { id: params.reviewId },
      data: { helpfulCount: { increment: 1 } },
    });

    return successResponse({ helpfulCount: review.helpfulCount });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
