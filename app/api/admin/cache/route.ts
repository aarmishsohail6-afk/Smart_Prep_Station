import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { serverCache } from "@/lib/cache";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const stats = serverCache.getStats();
  return successResponse({
    ...stats,
    hitRatio:
      stats.hits + stats.misses > 0
        ? Math.round((stats.hits / (stats.hits + stats.misses)) * 100) + "%"
        : "0%",
  });
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json().catch(() => ({}));
    if (body.clearAll) {
      serverCache.clear();
      return successResponse({ message: "Entire cache cleared successfully." });
    }

    if (Array.isArray(body.tags) && body.tags.length > 0) {
      const purgedCount = serverCache.invalidateTags(body.tags);
      return successResponse({
        message: `Purged ${purgedCount} cache entries for tags: ${body.tags.join(", ")}`,
      });
    }

    serverCache.clear();
    return successResponse({ message: "Cache cleared." });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}
