/** Single source of truth for the delivery estimate shown to customers. */
export const DELIVERY_ETA_LABEL = "7-10 business days";
/** Calendar days added to the order date for the estimated delivery date. */
export const DELIVERY_ETA_DAYS = 9;

/** Express delivery: chosen at checkout, adds a flat fee to the shipping charges. */
export const EXPRESS_DELIVERY_FEE = 100;
export const EXPRESS_DELIVERY_NAME = "Express Delivery";
export const EXPRESS_ETA_LABEL = "Within 5 days";
export const EXPRESS_ETA_DAYS = 5;

export function deliveryEtaLabel(isExpress?: boolean | null): string {
  return isExpress ? EXPRESS_ETA_LABEL : DELIVERY_ETA_LABEL;
}

export function estimatedDeliveryDate(from: Date | string = new Date(), isExpress?: boolean | null): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + (isExpress ? EXPRESS_ETA_DAYS : DELIVERY_ETA_DAYS));
  return d;
}
