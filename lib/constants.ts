export const ORDER_STATUSES = [
  { value: "PENDING", label: "Pending", color: "yellow" },
  { value: "CONFIRMED", label: "Confirmed", color: "blue" },
  { value: "PROCESSING", label: "Processing", color: "purple" },
  { value: "SHIPPED", label: "Shipped", color: "orange" },
  { value: "DELIVERED", label: "Delivered", color: "green" },
  { value: "CANCELLED", label: "Cancelled", color: "red" },
  { value: "REFUNDED", label: "Refunded", color: "gray" },
] as const;

export const PAYMENT_METHODS = [
  { value: "CASH_ON_DELIVERY", label: "Cash on Delivery" },
  { value: "STRIPE", label: "Credit / Debit Card" },
  { value: "PAYPAL", label: "PayPal" },
  { value: "EASYPAISA", label: "EasyPaisa" },
  { value: "JAZZCASH", label: "JazzCash" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
] as const;

export const PAYMENT_STATUSES = [
  { value: "PENDING", label: "Pending", color: "yellow" },
  { value: "PAID", label: "Paid", color: "green" },
  { value: "FAILED", label: "Failed", color: "red" },
  { value: "REFUNDED", label: "Refunded", color: "gray" },
] as const;

export const DEFAULT_SHIPPING_COST = 300;

export const FREE_SHIPPING_THRESHOLD = 5000;

export const COD_FEE = 0; // Set to a value like 50 if you want to charge a COD fee

export const TAX_RATE = 0;

export const CURRENCY = "PKR";

export const SITE_NAME = "SPS";

export const SITE_DESCRIPTION =
  "Premium AKU-EB study materials and past papers";

export const PRODUCTS_PER_PAGE = 12;

export const ADMIN_EMAIL = "admin@SmartPrep Station.com";

export const MAX_IMAGES_PER_PRODUCT = 8;

export const LOW_STOCK_THRESHOLD = 5;

export const COUPON_CODE_LENGTH = 10;

export const ORDER_NUMBER_PREFIX = "TRD";

export const REVIEW_MAX_IMAGES = 3;

export const TOAST_DURATION = 4000;

export const SEARCH_DEBOUNCE_MS = 400;
