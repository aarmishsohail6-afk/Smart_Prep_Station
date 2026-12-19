// Pure helpers shared by server (invoice PDF) and client (order views).

export interface MapLocationLike {
  latitude?: number | null;
  longitude?: number | null;
  mapAddress?: string | null;
}

export function hasMapLocation(a?: MapLocationLike | null): a is MapLocationLike & {
  latitude: number;
  longitude: number;
} {
  return (
    !!a &&
    typeof a.latitude === "number" &&
    typeof a.longitude === "number" &&
    Number.isFinite(a.latitude) &&
    Number.isFinite(a.longitude)
  );
}

/** True when the text is just coordinates (e.g. "24.88570, 67.02724"), not an address. */
export function isCoordinateText(text?: string | null): boolean {
  return !!text && /^\s*-?\d{1,3}(\.\d+)?\s*[, ]\s*-?\d{1,3}(\.\d+)?\s*$/.test(text);
}

export function googleMapsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function googleMapsDirectionsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}
