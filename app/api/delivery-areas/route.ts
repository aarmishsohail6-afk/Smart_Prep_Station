import { successResponse, errorResponse } from "@/lib/api-response";
import { getEffectiveDeliveryAreas } from "@/lib/delivery-areas-server";

// Public: the delivery areas + fees the checkout should use right now.
export async function GET() {
  try {
    const areas = await getEffectiveDeliveryAreas();
    return successResponse({ areas }, 200, {
      "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
