import { prisma } from "@/lib/prisma";
import { serverCache } from "@/lib/cache";
import { CACHE_TAGS } from "@/lib/db-cache";
import { DEFAULT_LANDING, LANDING_SETTING_KEY, sanitizeLanding, type LandingCfg } from "@/lib/landing-config";

/** The landing layout to render now: the saved one, else the built-in default. Cached 60s, cleared when an admin saves. */
export async function getLandingConfig(): Promise<LandingCfg> {
  try {
    return await serverCache.getOrSet(
      "db:settings:landing",
      async () => {
        const row = await prisma.siteSettings.findUnique({ where: { key: LANDING_SETTING_KEY } });
        return row ? sanitizeLanding(row.value) : DEFAULT_LANDING;
      },
      { ttlSeconds: 60, tags: [CACHE_TAGS.SETTINGS] }
    );
  } catch {
    return DEFAULT_LANDING;
  }
}
