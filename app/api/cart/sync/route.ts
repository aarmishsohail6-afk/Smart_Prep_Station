import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { items } = await req.json();

  if (!Array.isArray(items)) {
    return errorResponse("items must be an array", 400);
  }

  // A browser cart can hold ids the database doesn't have (deleted products,
  // re-seeded data, or the built-in shelf books). Saving those would break the
  // cart_items foreign keys, so only real products / variants are written.
  const ids = items.map((i: any) => i?.productId).filter((id: any) => typeof id === "string");
  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: { id: true, variants: { select: { id: true } } },
  });
  const known = new Map<string, Set<string>>(
    products.map((p: { id: string; variants: { id: string }[] }) => [p.id, new Set(p.variants.map((v) => v.id))])
  );
  const skipped: string[] = [];

  for (const item of items) {
    const variants = known.get(item?.productId);
    if (!variants || (item.variantId && !variants.has(item.variantId))) {
      if (item?.productId) skipped.push(item.productId);
      continue;
    }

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

  return NextResponse.json({ success: true, data: mergedItems, skipped });
}
