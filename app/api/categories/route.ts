import { successResponse, errorResponse } from "@/lib/api-response";
import { getCachedCategories } from "@/lib/db-cache";

export async function GET() {
  try {
    const categories = await getCachedCategories();

    return successResponse(categories, 200, {
      "Cache-Control": "public, max-age=120, s-maxage=3600, stale-while-revalidate=86400",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
