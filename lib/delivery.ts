/** Single source of truth for the delivery estimate shown to customers. */
export const DELIVERY_ETA_LABEL = "7-10 business days";
/** Calendar days added to the order date for the estimated delivery date. */
export const DELIVERY_ETA_DAYS = 11;

export function estimatedDeliveryDate(from: Date | string = new Date()): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + DELIVERY_ETA_DAYS);
  return d;
}
