export interface PaymentResult {
  success: boolean;
  orderId?: string;
  transactionId?: string;
  error?: string;
}

export interface PaymentInput {
  orderId: string;
  amount: number;
  currency?: string;
  metadata?: Record<string, any>;
}

export type PaymentMethodKey =
  | "CASH_ON_DELIVERY"
  | "STRIPE"
  | "PAYPAL"
  | "EASYPAISA"
  | "JAZZCASH"
  | "BANK_TRANSFER";
