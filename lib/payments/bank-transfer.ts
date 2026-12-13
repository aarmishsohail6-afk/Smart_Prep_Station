import { PaymentInput, PaymentResult } from "./types";

export async function processBankTransfer(input: PaymentInput): Promise<PaymentResult> {
  return {
    success: false,
    error: "Bank Transfer is coming soon. Please select Cash on Delivery for now.",
  };
}
