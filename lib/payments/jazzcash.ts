import { PaymentInput, PaymentResult } from "./types";

export async function processJazzcash(input: PaymentInput): Promise<PaymentResult> {
  return {
    success: false,
    error: "JazzCash payments are coming soon. Please select Cash on Delivery for now.",
  };
}
