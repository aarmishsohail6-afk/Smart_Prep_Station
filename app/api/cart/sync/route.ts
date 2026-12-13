import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { items } = await req.json();

  if (!Array.isArray(items)) {
    return errorResponse("items must be an array", 400);
  }

  for (const item of items) {
    const existing = await prisma.cartItem.findFirst({
      where: {
        userId: session.user.id,
        productId: item.productId,
        variantId: item.variantId || null,
      },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + item.quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          userId: session.user.id,
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        },
      });
    }
  }

  const mergedItems = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          regularPrice: true,
          salePrice: true,
          media: { where: { isMain: true }, take: 1, select: { url: true } },
        },
      },
      variant: { include: { options: true } },
    },
  });

  return successResponse(mergedItems);
}
