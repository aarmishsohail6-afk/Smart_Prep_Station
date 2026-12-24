import { successResponse, errorResponse } from "@/lib/api-response";
import { getEffectiveDeliveryAreas } from "@/lib/delivery-areas-server";
import { getShippingMethod } from "@/lib/shipping-method-server";

// Public: what checkout needs right now -- the shipping method (area-based or
// fixed), the fixed fee, and the delivery areas. In FIXED mode the per-area
// prices are not sent to the browser at all (names only).
export async function GET() {
  try {
    const [method, areas] = await Promise.all([getShippingMethod(), getEffectiveDeliveryAreas()]);
    const express = { expressEnabled: method.expressEnabled, expressFee: method.expressFee };
    const payload =
      method.mode === "FIXED"
        ? { mode: method.mode, fixedFee: method.fixedFee, ...express, areas: areas.map((a) => ({ name: a.name, fee: method.fixedFee })) }
        : { mode: method.mode, fixedFee: method.fixedFee, ...express, areas };
    return successResponse(payload, 200, {
      "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
