import { PaymentInput, PaymentResult } from "./types";

export async function processCOD(input: PaymentInput): Promise<PaymentResult> {
  // Cash on Delivery requires no external transaction.
  // The order is immediately confirmed; payment is collected on delivery.
  return {
    success: true,
    orderId: input.orderId,
    transactionId: `COD-${input.orderId}`,
  };
}
