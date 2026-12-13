import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  const wishlist = await prisma.wishlist.findMany({
    where: { userId: session!.user.id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          regularPrice: true,
          salePrice: true,
          
          media: {
            where: { isMain: true },
            take: 1,
            select: { url: true, alt: true },
          },
          variants: { select: { stock: true } },
        },
      },
    },
    orderBy: { addedAt: "desc" },
  });

  return successResponse(wishlist);
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { productId, variantId } = await req.json();

  if (!productId) return errorResponse("Product ID is required", 400);

  const existing = await prisma.wishlist.findFirst({
    where: { userId: session!.user.id, productId },
  });

  if (existing) {
    return errorResponse("Product already in wishlist", 409);
  }

  const item = await prisma.wishlist.create({
    data: {
      userId: session!.user.id,
      productId,
      variantId,
    },
  });

  return successResponse(item, 201);
}

export async function DELETE(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { productId } = await req.json();

  await prisma.wishlist.deleteMany({
    where: { userId: session!.user.id, productId },
  });

  return successResponse({ message: "Removed from wishlist" });
}
