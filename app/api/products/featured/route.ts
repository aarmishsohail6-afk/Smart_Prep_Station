import { successResponse, errorResponse } from "@/lib/api-response";
import { getCachedFeaturedProducts } from "@/lib/db-cache";

export async function GET() {
  try {
    const products = await getCachedFeaturedProducts();
    return successResponse(products, 200, {
      // Public product data — browser caches for 60s, CDN/proxy for 5 min,
      // serves stale for up to 10 min while revalidating in background.
      "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
