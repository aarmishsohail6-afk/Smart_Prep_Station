import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { errorResponse } from "@/lib/api-response";
import { CoverError, resolveCovers, type LoadSubjectProduct } from "@/lib/covers/resolve";
import { renderCovers } from "@/lib/covers/render";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Cover pages for one order, as a single PDF (one page per cover).
 * Per-subject products give one cover; bundles give one cover per subject available
 * for the bundle's chosen Grade / Group / Islamiyat Medium. Anything that can't be
 * worked out is returned as { success: false, error } so the admin sees why.
 */
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      select: {
        orderNumber: true,
        items: {
          select: {
            productName: true,
            quantity: true,
            variantId: true,
            product: { select: { slug: true, name: true } },
            variant: { select: { id: true, sku: true, options: { select: { value: true, group: { select: { name: true } } } } } },
          },
          orderBy: { id: "asc" },
        },
      },
    });
    if (!order) return errorResponse("Order not found", 404);

    const load: LoadSubjectProduct = async (slug) => {
      const p = await prisma.product.findUnique({
        where: { slug },
        select: {
          name: true,
          variants: {
            where: { isActive: true },
            orderBy: { id: "asc" }, // creation order = the order subjects were set up in
            select: { id: true, sku: true, options: { select: { value: true, group: { select: { name: true } } } } },
          },
        },
      });
      return p;
    };

    const { covers } = await resolveCovers(order.items, load);
    const pdf = await renderCovers(covers);

    return new Response(Buffer.from(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="covers-${order.orderNumber}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e: any) {
    if (e instanceof CoverError) return errorResponse(e.message, 422);
    console.error("Cover PDF error:", e?.message, e?.stack);
    return errorResponse("Couldn't generate the covers because of a server error. Check the server logs.", 500);
  }
}
