import { successResponse, errorResponse } from "@/lib/api-response";
import { getShippingMethod, getFreeShippingThreshold } from "@/lib/shipping-method-server";

// Must be dynamic: without this Next.js 14 renders the route once at build time and
// the storefront would never see the threshold the admin saves.
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Public: lightweight shipping config for the storefront (cart drawers, banners, checkout).
export async function GET() {
  try {
    const [method, freeShippingThreshold] = await Promise.all([getShippingMethod(), getFreeShippingThreshold()]);
    return successResponse(
      { ...method, freeShippingThreshold },
      200,
      { "Cache-Control": "no-store, max-age=0" }
    );
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
