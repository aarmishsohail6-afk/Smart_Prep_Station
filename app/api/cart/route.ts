import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return successResponse([]);

  const items = await prisma.cartItem.findMany({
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
      variant: {
        include: { options: true },
      },
    },
  });

  return successResponse(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { productId, variantId, quantity } = await req.json();

  if (!productId) return errorResponse("Product ID is required", 400);

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) return errorResponse("Product not found", 404);

  const existing = await prisma.cartItem.findFirst({
    where: { userId: session.user.id, productId, variantId: variantId || null },
  });

  if (existing) {
    const updated = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + (quantity || 1) },
    });
    return successResponse(updated);
  }

  const item = await prisma.cartItem.create({
    data: {
      userId: session.user.id,
      productId,
      variantId,
      quantity: quantity || 1,
    },
  });

  return successResponse(item, 201);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { id, quantity } = await req.json();

  if (!id || quantity === undefined) {
    return errorResponse("id and quantity are required", 400);
  }

  const item = await prisma.cartItem.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!item) return errorResponse("Cart item not found", 404);

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id } });
    return successResponse({ message: "Item removed" });
  }

  const updated = await prisma.cartItem.update({
    where: { id },
    data: { quantity },
  });

  return successResponse(updated);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { id } = await req.json();

  if (!id) return errorResponse("id is required", 400);

  await prisma.cartItem.deleteMany({
    where: { id, userId: session.user.id },
  });

  return successResponse({ message: "Item removed" });
}
