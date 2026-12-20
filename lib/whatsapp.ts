// Single source of truth for the brand's WhatsApp contact link.
// Same URL used by the floating WhatsApp button, footer and contact page.
export const BRAND_WHATSAPP_URL =
  "https://api.whatsapp.com/send/?phone=923343520477&text=Hi%21+I+have+a+question+about+a+product%2Fitem+in+your+store.+Can+you+help+me%3F&type=phone_number&app_absent=0";

const BRAND_WHATSAPP_PHONE = "923343520477";

/** Same brand chat, but with a custom pre-filled message. */
export function whatsappUrlWithMessage(message: string): string {
  return `https://api.whatsapp.com/send/?phone=${BRAND_WHATSAPP_PHONE}&text=${encodeURIComponent(message)}&type=phone_number&app_absent=0`;
}

/** Message used when a customer can't find their delivery area in the list. */
export function missingAreaWhatsappUrl(typedArea?: string): string {
  const typed = (typedArea ?? "").trim().slice(0, 120);
  return whatsappUrlWithMessage(
    typed
      ? `Hi! I can't find my delivery area: "${typed}"`
      : "Hi! I can't find my delivery area."
  );
}
