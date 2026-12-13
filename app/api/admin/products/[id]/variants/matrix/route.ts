import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { variants } = await req.json();
  // variants: Array<{ id?: string, optionIds: string[], price?: number, stock: number, sku?: string, isActive?: boolean }>

  if (!Array.isArray(variants)) {
    return errorResponse("variants must be an array", 400);
  }

  const productId = params.id;

  const results = await prisma.$transaction(async (tx) => {
    const saved = [];
    for (const v of variants) {
      if (v.id) {
        // Update existing
        const updated = await tx.productVariant.update({
          where: { id: v.id },
          data: {
            price: v.price ?? null,
            stock: v.stock ?? 0,
            sku: v.sku || null,
            image: v.image || null,
            isActive: v.isActive ?? true,
            options: {
              set: v.optionIds.map((oid: string) => ({ id: oid })),
            },
          },
          include: { options: true },
        });
        saved.push(updated);
      } else {
        // Create new
        const created = await tx.productVariant.create({
          data: {
            productId,
            price: v.price ?? null,
            stock: v.stock ?? 0,
            sku: v.sku || null,
            image: v.image || null,
            isActive: v.isActive ?? true,
            options: {
              connect: v.optionIds.map((oid: string) => ({ id: oid })),
            },
          },
          include: { options: true },
        });
        saved.push(created);
      }
    }
    return saved;
  }, {
    maxWait: 10000,
    timeout: 30000,
  });

  invalidateCache([CACHE_TAGS.PRODUCTS]);
  return successResponse(results);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { variantId } = await req.json();
  await prisma.productVariant.delete({ where: { id: variantId } });

  invalidateCache([CACHE_TAGS.PRODUCTS]);
  return successResponse({ deleted: variantId });
}
