import { PaymentInput, PaymentResult } from "./types";

export async function processPaypal(input: PaymentInput): Promise<PaymentResult> {
  return {
    success: false,
    error: "PayPal payments are coming soon. Please select Cash on Delivery for now.",
  };
}
