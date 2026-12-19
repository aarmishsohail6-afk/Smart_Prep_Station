import { getCachedSiteSettings } from "@/lib/db-cache";
import { DEFAULT_KARACHI_AREAS, DELIVERY_AREAS_SETTING_KEY, type DeliveryArea } from "@/lib/delivery-areas";

export interface DeliveryAreasSetting {
  areas: DeliveryArea[];
  fileName?: string;
  updatedAt?: string;
}

/** Custom (uploaded) areas if an admin has uploaded a CSV, otherwise null. */
export async function getCustomDeliveryAreas(): Promise<DeliveryAreasSetting | null> {
  const settings = await getCachedSiteSettings();
  const v = settings[DELIVERY_AREAS_SETTING_KEY] as DeliveryAreasSetting | undefined;
  if (!v || !Array.isArray(v.areas) || v.areas.length === 0) return null;
  const areas = v.areas.filter(
    (a) => a && typeof a.name === "string" && typeof a.fee === "number" && Number.isFinite(a.fee)
  );
  return areas.length ? { ...v, areas } : null;
}

/** The list the storefront should use right now (uploaded CSV, else built-in default). */
export async function getEffectiveDeliveryAreas(): Promise<DeliveryArea[]> {
  const custom = await getCustomDeliveryAreas();
  return custom ? custom.areas : DEFAULT_KARACHI_AREAS;
}
