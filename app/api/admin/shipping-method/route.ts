import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";
import {
  SHIPPING_METHOD_SETTING_KEY,
  MAX_FIXED_SHIPPING_FEE,
  normalizeShippingMethod,
} from "@/lib/shipping-method";
import { getShippingMethod } from "@/lib/shipping-method-server";

// GET -> the current shipping method { mode, fixedFee }
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  try {
    return successResponse(await getShippingMethod());
  } catch (e: any) {
    return errorResponse(e.message || "Failed to load", 500);
  }
}

// PUT { mode: "AREA_BASED" | "FIXED", fixedFee: number }
export async function PUT(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    if (body?.mode !== "AREA_BASED" && body?.mode !== "FIXED") {
      return errorResponse("Invalid shipping method.", 400);
    }
    const fee = Number(body?.fixedFee);
    if (!Number.isFinite(fee) || fee < 0 || fee > MAX_FIXED_SHIPPING_FEE) {
      return errorResponse(`Fixed shipping fee must be between 0 and ${MAX_FIXED_SHIPPING_FEE}.`, 400);
    }

    const expressFee = body?.expressFee === undefined ? undefined : Number(body.expressFee);
    if (expressFee !== undefined && (!Number.isFinite(expressFee) || expressFee < 0 || expressFee > MAX_FIXED_SHIPPING_FEE)) {
      return errorResponse(`Express delivery fee must be between 0 and ${MAX_FIXED_SHIPPING_FEE}.`, 400);
    }
    const current = await getShippingMethod();
    const value = normalizeShippingMethod({
      mode: body.mode,
      fixedFee: fee,
      expressEnabled: typeof body.expressEnabled === "boolean" ? body.expressEnabled : current.expressEnabled,
      expressFee: expressFee ?? current.expressFee,
    });
    await prisma.siteSettings.upsert({
      where: { key: SHIPPING_METHOD_SETTING_KEY },
      update: { value: value as any },
      create: { key: SHIPPING_METHOD_SETTING_KEY, value: value as any },
    });
    invalidateCache([CACHE_TAGS.SETTINGS]);

    await logAdminAction({
      adminId: session!.user.id,
      action: "UPDATE",
      entity: "ShippingMethod",
      after: value,
    });

    return successResponse({ message: "Shipping method saved.", ...value });
  } catch (e: any) {
    return errorResponse(e.message || "Save failed", 500);
  }
}
