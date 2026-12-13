import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

/**
 * PUT /api/admin/products/[id]/variants/[variantId]
 *
 * Two modes — determined by the `type` field in the request body:
 *
 * type: "group"  → updates a VariantGroup and syncs its VariantOptions
 * type: "variant" (default) → updates a ProductVariant (price/stock/sku)
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string; variantId: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await req.json();

  // ── Group + options update ──────────────────────────────────────────────
  if (body.type === "group") {
    const { name, options } = body;

    if (!name) return errorResponse("Group name is required", 400);

    const existingGroup = await prisma.variantGroup.findFirst({
      where: { id: params.variantId, productId: params.id },
      include: { options: true },
    });

    if (!existingGroup) return errorResponse("Variant group not found", 404);

    await prisma.variantGroup.update({
      where: { id: params.variantId },
      data: { name },
    });

    const incomingIds = (options || [])
      .filter((o: any) => o.id)
      .map((o: any) => o.id);

    // Delete removed options
    const toDelete = existingGroup.options
      .filter((o) => !incomingIds.includes(o.id))
      .map((o) => o.id);

    if (toDelete.length > 0) {
      await prisma.variantOption.deleteMany({ where: { id: { in: toDelete } } });
    }

    // Upsert options
    for (const opt of options || []) {
      if (opt.id) {
        await prisma.variantOption.update({
          where: { id: opt.id },
          data: { value: opt.value, colorHex: opt.colorHex ?? null },
        });
      } else {
        await prisma.variantOption.create({
          data: {
            groupId: params.variantId,
            value: opt.value,
            colorHex: opt.colorHex ?? null,
          },
        });
      }
    }

    const updated = await prisma.variantGroup.findUnique({
      where: { id: params.variantId },
      include: { options: true },
    });

    return successResponse(updated);
  }

  // ── ProductVariant update (default) ────────────────────────────────────
  const { price, stock, sku, image, isActive } = body;

  const variant = await prisma.productVariant.findFirst({
    where: { id: params.variantId, productId: params.id },
  });
  if (!variant) return errorResponse("Variant not found", 404);

  const updated = await prisma.productVariant.update({
    where: { id: params.variantId },
    data: {
      ...(price !== undefined && { price }),
      ...(stock !== undefined && { stock }),
      ...(sku !== undefined && { sku }),
      ...(image !== undefined && { image }),
      ...(isActive !== undefined && { isActive }),
    },
  });

  // Low stock notification
  if (updated.stock <= 5 && updated.stock > 0) {
    const { createAdminNotification } = await import("@/lib/notifications");
    createAdminNotification({
      type: "low_stock",
      title: "Low Stock Alert",
      message: `A product variant has only ${updated.stock} units remaining.`,
      link: "/admin/inventory",
    }).catch(() => {});
  }

  return successResponse(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; variantId: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  await prisma.productVariant.delete({ where: { id: params.variantId } });

  return successResponse({ message: "Variant deleted." });
}
