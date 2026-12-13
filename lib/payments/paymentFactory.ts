import { PaymentInput, PaymentResult, PaymentMethodKey } from "./types";
import { processCOD } from "./cod";
import { processStripe } from "./stripe";
import { processPaypal } from "./paypal";
import { processEasypaisa } from "./easypaisa";
import { processJazzcash } from "./jazzcash";
import { processBankTransfer } from "./bank-transfer";

export async function processPayment(
  method: PaymentMethodKey,
  input: PaymentInput
): Promise<PaymentResult> {
  switch (method) {
    case "CASH_ON_DELIVERY":
      return processCOD(input);
    case "STRIPE":
      return processStripe(input);
    case "PAYPAL":
      return processPaypal(input);
    case "EASYPAISA":
      return processEasypaisa(input);
    case "JAZZCASH":
      return processJazzcash(input);
    case "BANK_TRANSFER":
      return processBankTransfer(input);
    default:
      return { success: false, error: "Invalid payment method" };
  }
}
