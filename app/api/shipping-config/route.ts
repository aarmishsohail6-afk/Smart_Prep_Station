import { successResponse, errorResponse } from "@/lib/api-response";
import { getShippingMethod, getFreeShippingThreshold } from "@/lib/shipping-method-server";

// Public: lightweight shipping config for the storefront (cart drawers, banners, checkout).
export async function GET() {
  try {
    const [method, freeShippingThreshold] = await Promise.all([getShippingMethod(), getFreeShippingThreshold()]);
    return successResponse(
      { ...method, freeShippingThreshold },
      200,
      { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=60" }
    );
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
