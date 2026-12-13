import { PaymentInput, PaymentResult } from "./types";

// STUBBED: Stripe integration is not yet active.
// When ready, initialize the Stripe SDK here using STRIPE_SECRET_KEY
// and create a PaymentIntent, then confirm it client-side with Stripe Elements.
export async function processStripe(input: PaymentInput): Promise<PaymentResult> {
  return {
    success: false,
    error: "Stripe payments are coming soon. Please select Cash on Delivery for now.",
  };
}
