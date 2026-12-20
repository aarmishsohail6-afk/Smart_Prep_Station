import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import { render } from "@react-email/components";
import { requireAdmin } from "@/lib/auth-helpers";
import WelcomeEmail from "@/lib/emails/WelcomeEmail";
import VerifyEmailEmail from "@/lib/emails/VerifyEmailEmail";
import OrderConfirmationEmail from "@/lib/emails/OrderConfirmationEmail";
import OrderStatusEmail from "@/lib/emails/OrderStatusEmail";
import ShippingNotificationEmail from "@/lib/emails/ShippingNotificationEmail";
import PasswordResetEmail from "@/lib/emails/PasswordResetEmail";
import NewsletterWelcomeEmail from "@/lib/emails/NewsletterWelcomeEmail";
import AbandonedCartEmail from "@/lib/emails/AbandonedCartEmail";    
import AffiliateCommissionEmail from "@/lib/emails/AffiliateCommissionEmail";
import AffiliateWithdrawalPaidEmail from "@/lib/emails/AffiliateWithdrawalPaidEmail";

const SAMPLE_DATA = {
  welcome: () =>
    WelcomeEmail({ name: "Sarah Ahmed" }),
  "verify-email": () =>
    VerifyEmailEmail({ name: "Sarah Ahmed", otp: "482913" }),
  "password-reset": () =>
    PasswordResetEmail({ name: "Sarah Ahmed", resetUrl: "https://SmartPrep Station.com/reset-password?token=sample" }),
  "order-confirmation": () =>
    OrderConfirmationEmail({
      customerName: "Sarah Ahmed",
      orderNumber: "SPS-482913",
      items: [
        { productName: "Toothpaste Squeezer Pro", quantity: 2, price: 699, total: 1398 },
        { productName: "Smart Desk Organizer", variantName: "Black", quantity: 1, price: 1499, total: 1499 },
      ],
      subtotal: 2897,
      shippingCost: 0,
      discount: 200,
      total: 2697,
      address: "House 12, Street 5, DHA Phase 6, Karachi, Pakistan",
      trackUrl: "https://SmartPrep Station.com/track-order",
    }),
  "order-status": () =>
    OrderStatusEmail({
      customerName: "Sarah Ahmed",
      orderNumber: "SPS-482913",
      status: "SHIPPED",
      trackUrl: "https://SmartPrep Station.com/track-order",
    }),
  "shipping-notification": () =>
    ShippingNotificationEmail({
      customerName: "Sarah Ahmed",
      orderNumber: "SPS-482913",
      estimatedDelivery: "June 23, 2026",
      trackUrl: "https://SmartPrep Station.com/track-order",
    }),
"newsletter-welcome": () =>
    NewsletterWelcomeEmail({
      name: "Sarah Ahmed",
      unsubscribeUrl: "https://SmartPrep Station.com/newsletter/unsubscribe?token=sample",
    }),
  "abandoned-cart": () =>
    AbandonedCartEmail({
      customerName: "Sarah Ahmed",
      items: [
        { name: "Toothpaste Squeezer Pro", quantity: 2, price: 699 },
        { name: "Smart Desk Organizer", quantity: 1, price: 1499 },
      ],
      cartTotal: 2897,
      checkoutUrl: "https://SmartPrep Station.com/cart",
    }),
  "affiliate-commission": () =>
    AffiliateCommissionEmail({
      affiliateName: "Sarah Ahmed",
      productName: "Toothpaste Squeezer Pro",
        commissionAmount: 500,
      orderValue: 20000,
    }),
  "affiliate-withdrawal-paid": () =>
    AffiliateWithdrawalPaidEmail({
      affiliateName: "Sarah Ahmed",
      amount: 1500,
      bankName: "Meezan Bank",
      accountNumber: "12345678901234",
    }),
};

export async function GET(
  req: NextRequest,
  { params }: { params: { template: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const generator = SAMPLE_DATA[params.template as keyof typeof SAMPLE_DATA];

  if (!generator) {
    return new Response("Template not found", { status: 404 });
  }

  // in a real email the logo is attached (cid:); in the browser preview point it at the public file
  const logoUri = "data:image/png;base64," + fs.readFileSync(path.join(process.cwd(), "public", "images", "logo-email.png")).toString("base64");
  const html = (await render(generator())).replace("cid:sps-logo", logoUri);

  return new Response(html, {
    headers: { "Content-Type": "text/html" },
  });
}
