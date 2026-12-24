import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const settings = await prisma.siteSettings.findMany();
  const result: Record<string, any> = {};
  settings.forEach((s) => (result[s.key] = s.value));

  return successResponse(result);
}

export async function PUT(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();

    // Validate + normalise the free shipping threshold before it is stored.
    if (body?.shipping && typeof body.shipping === "object") {
      const raw = (body.shipping as any).freeShippingThreshold;
      const n = Number(raw);
      if (raw === "" || raw === null || raw === undefined || !Number.isFinite(n) || n < 0) {
        return errorResponse("Free Shipping Threshold must be a number of 0 or more (0 = no free shipping).", 400);
      }
      body.shipping = { ...body.shipping, freeShippingThreshold: Math.round(n) };
    }

    for (const [key, value] of Object.entries(body)) {
      await prisma.siteSettings.upsert({
        where: { key },
        update: { value: value as any },
        create: { key, value: value as any },
      });
    }

    // Invalidate settings cache
    invalidateCache([CACHE_TAGS.SETTINGS]);

    // Log activity
    await logAdminAction({
      adminId: session!.user.id,
      action: "UPDATE",
      entity: "SiteSettings",
      after: body,
    });

    return successResponse({ message: "Settings saved." });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

export async function POST(req: NextRequest) {
  return PUT(req);
}
