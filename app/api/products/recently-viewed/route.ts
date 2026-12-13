import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { productId } = await req.json();
    if (!productId) return successResponse({ message: "No productId" });

    const session = await auth();

    if (session?.user) {
      const existing = await prisma.recentlyViewed.findFirst({
        where: { userId: session.user.id, productId },
      });

      if (existing) {
        await prisma.recentlyViewed.update({
          where: { id: existing.id },
          data: { viewedAt: new Date() },
        });
      } else {
        await prisma.recentlyViewed.create({
          data: { userId: session.user.id, productId },
        });
      }

      // Keep only last 20 per user
      const all = await prisma.recentlyViewed.findMany({
        where: { userId: session.user.id },
        orderBy: { viewedAt: "desc" },
        select: { id: true },
      });

      if (all.length > 20) {
        const toDelete = all.slice(20).map((r) => r.id);
        await prisma.recentlyViewed.deleteMany({ where: { id: { in: toDelete } } });
      }
    }

    return successResponse({ message: "Tracked" });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const session = await auth();
    const idsParam = searchParams.get("ids");

    let productIds: string[] = [];

    if (session?.user) {
      const viewed = await prisma.recentlyViewed.findMany({
        where: { userId: session.user.id },
        orderBy: { viewedAt: "desc" },
        take: 16,
        select: { productId: true },
      });
      productIds = Array.from(new Set(viewed.map((v) => v.productId))).slice(0, 8);
    } else if (idsParam) {
      productIds = Array.from(new Set(idsParam.split(",").filter(Boolean))).slice(0, 8);
    }

    if (productIds.length === 0) return successResponse([]);

    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        regularPrice: true,
        salePrice: true,
        soldCount: true,
        media: {
          where: { isMain: true },
          take: 1,
          select: { url: true, alt: true },
        },
        variants: { select: { stock: true } },
        variantGroups: { select: { id: true } },
        _count: { select: { reviews: true, variantGroups: true } },
      },
    });

    // Preserve order
    const ordered = productIds
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);

    return successResponse(ordered);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
