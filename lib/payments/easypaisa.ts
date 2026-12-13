import { PaymentInput, PaymentResult } from "./types";

export async function processEasypaisa(input: PaymentInput): Promise<PaymentResult> {
  return {
    success: false,
    error: "EasyPaisa payments are coming soon. Please select Cash on Delivery for now.",
  };
}
