import { render } from "@react-email/components";
import WelcomeEmail from "@/lib/emails/WelcomeEmail";
import VerifyEmailEmail from "@/lib/emails/VerifyEmailEmail";
import OrderConfirmationEmail from "@/lib/emails/OrderConfirmationEmail";
import OrderStatusEmail from "@/lib/emails/OrderStatusEmail";
import ShippingNotificationEmail from "@/lib/emails/ShippingNotificationEmail";
import PasswordResetEmail from "@/lib/emails/PasswordResetEmail";
import { sendEmail } from "@/lib/email";

const SITE_NAME = "SmartPrep Station";
const SITE_URL = process.env.NEXTAUTH_URL || "http://localhost:3000";
const BRAND_COLOR = "#4ADE80";

export async function sendVerificationEmail({
  to,
  name,
  otp,
}: {
  to: string;
  name: string;
  otp: string;
}) {
  const html = await render(VerifyEmailEmail({ name, otp }));

  await sendEmail({
    to,
    subject: `${otp} is your SmartPrep Station verification code`,
    html,
    template: "verify-email",
  });
}
export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: {
  to: string;
  name: string;
  resetUrl: string;
}) {
  const html = await render(PasswordResetEmail({ name, resetUrl }));

  await sendEmail({
    to,
    subject: "Reset your SmartPrep Station password",
    html,
    template: "password-reset",
  });
}
export async function sendOrderConfirmationEmail({
  to,
  orderNumber,
  customerName,
  items,
  total,
  subtotal,
  shippingCost,
  discount,
  address,
}: {
  to: string;
  orderNumber: string;
  customerName: string;
  items: { productName: string; variantName?: string | null; quantity: number; price: number; total: number }[];
  total: number;
  subtotal?: number;
  shippingCost?: number;
  discount?: number;
  address?: string;
}) {
  const trackUrl = `${process.env.NEXTAUTH_URL}/track-order`;

  const html = await render(
    OrderConfirmationEmail({
      customerName,
      orderNumber,
      items,
      subtotal: subtotal ?? total,
      shippingCost: shippingCost ?? 0,
      discount: discount ?? 0,
      total,
      address: address ?? "N/A",
      trackUrl,
    })
  );

  await sendEmail({
    to,
    subject: `Order Confirmed - ${orderNumber}`,
    html,
    template: "order-confirmation",
  });
}

  export async function sendOrderStatusEmail({
  to,
  customerName,
  orderNumber,
  status,
}: {
  to: string;
  customerName: string;
  orderNumber: string;
  status: string;
}) {
  const trackUrl = `${process.env.NEXTAUTH_URL}/track-order`;

  const html = await render(
    OrderStatusEmail({ customerName, orderNumber, status, trackUrl })
  );

  await sendEmail({
    to,
    subject: `Order ${orderNumber} - Status Update: ${status}`,
    html,
    template: "order-status",
  });
}
export async function sendShippingNotificationEmail({
  to,
  customerName,
  orderNumber,
  trackingNumber,
  estimatedDelivery,
}: {
  to: string;
  customerName: string;
  orderNumber: string;
  trackingNumber?: string;
  estimatedDelivery: string;
}) {
  const trackUrl = `${process.env.NEXTAUTH_URL}/track-order`;

  const html = await render(
    ShippingNotificationEmail({
      customerName,
      orderNumber,
      trackingNumber,
      estimatedDelivery,
      trackUrl,
    })
  );

  await sendEmail({
    to,
    subject: `Your order ${orderNumber} has shipped!`,
    html,
    template: "shipping-notification",
  });
}
export async function sendWelcomeEmail(to: string, name: string) {
  const html = await render(WelcomeEmail({ name }));

  await sendEmail({
    to,
    subject: "Welcome to SmartPrep Station! 🎉",
    html,
    template: "welcome",
  });
}
export async function sendAdminNewOrderNotification({
  orderNumber,
  customerName,
  customerEmail,
  customerPhone,
  items,
  total,
  shippingAddress,
}: {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: { productName: string; quantity: number; total: number }[];
  total: number;
  shippingAddress: string;
}) {
  const adminEmail = process.env.GMAIL_USER || "admin@smartprepstation.com";

  const itemsHtml = items
    .map(
      (item) =>
        `<tr><td style="padding:8px 0;color:#FFFFFF;">${item.productName} (x${item.quantity})</td><td style="padding:8px 0;text-align:right;color:#FFFFFF;">Rs. ${item.total.toLocaleString()}</td></tr>`
    )
    .join("");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1A117A; border-bottom: 1px solid #3A2FA0; padding: 24px; text-align: center;">
        <h1 style="color: #C8FF1F; margin: 0; font-size: 24px;">SmartPrep Station</h1>
        <p style="color: #999; margin: 4px 0 0;">New Order Received!</p>
      </div>
      <div style="padding: 32px; background: #0C064D;">
        <div style="background: #252B54; border-radius: 8px; padding: 16px; margin-bottom: 20px; text-align: center;">
          <p style="margin: 0; color: #BFBFBF; font-size: 13px;">Order Number</p>
          <p style="margin: 4px 0 0; color: #C8FF1F; font-weight: bold; font-size: 18px;">${orderNumber}</p>
        </div>

        <h3 style="color: #FFFFFF; font-size: 14px; margin-bottom: 8px;">Customer Details</h3>
        <p style="color: #BFBFBF; margin: 4px 0; font-size: 14px;">${customerName}</p>
        <p style="color: #BFBFBF; margin: 4px 0; font-size: 14px;">${customerEmail}</p>
        <p style="color: #BFBFBF; margin: 4px 0; font-size: 14px;">${customerPhone}</p>

        <h3 style="color: #FFFFFF; font-size: 14px; margin: 20px 0 8px;">Shipping Address</h3>
        <p style="color: #BFBFBF; margin: 4px 0; font-size: 14px;">${shippingAddress}</p>

        <h3 style="color: #FFFFFF; font-size: 14px; margin: 20px 0 8px;">Items</h3>
        <table style="width: 100%; border-collapse: collapse;">
          ${itemsHtml}
        </table>

        <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #3A2FA0; text-align: right;">
          <p style="color: #C8FF1F; font-weight: bold; font-size: 16px; margin: 0;">Total: Rs. ${total.toLocaleString()}</p>
        </div>
      </div>
    </div>
  `;

  await sendEmail({
    to: adminEmail,
    subject: `New Order Received - ${orderNumber}`,
    html,
    template: "admin-new-order",
  });
}

export async function sendAbandonedCartEmail({
  to,
  customerName,
  items,
  cartTotal,
}: {
  to: string;
  customerName: string;
  items: { name: string; quantity: number; price: number }[];
  cartTotal: number;
}) {
  const { render } = await import("@react-email/components");
  const AbandonedCartEmail = (await import("@/lib/emails/AbandonedCartEmail")).default;

  const checkoutUrl = `${process.env.NEXTAUTH_URL}/cart`;

  const html = await render(
    AbandonedCartEmail({ customerName, items, cartTotal, checkoutUrl })
  );

  await sendEmail({
    to,
    subject: "You left something behind! Complete your order 🛒",
    html,
    template: "abandoned-cart",
  });
}

export async function sendAffiliateCommissionEmail({
  to,
  affiliateName,
  productName,
  commissionAmount,
  orderValue,
}: {
  to: string;
  affiliateName: string;
  productName: string;
  commissionAmount: number;
  orderValue: number;
}) {
  const { render } = await import("@react-email/components");
  const AffiliateCommissionEmail = (await import("@/lib/emails/AffiliateCommissionEmail")).default;

  const html = await render(
    AffiliateCommissionEmail({ affiliateName, productName, commissionAmount, orderValue })
  );

  await sendEmail({
    to,
    subject: "You Earned a Commission! 🎉",
    html,
    template: "affiliate-commission",
  });
}

export async function sendAffiliateWithdrawalPaidEmail({
  to,
  affiliateName,
  amount,
  bankName,
  accountNumber,
}: {
  to: string;
  affiliateName: string;
  amount: number;
  bankName: string;
  accountNumber: string;
}) {
  const { render } = await import("@react-email/components");
  const AffiliateWithdrawalPaidEmail = (await import("@/lib/emails/AffiliateWithdrawalPaidEmail")).default;

  const html = await render(
    AffiliateWithdrawalPaidEmail({ affiliateName, amount, bankName, accountNumber })
  );

  await sendEmail({
    to,
    subject: "Your withdrawal has been processed - SmartPrep Station",
    html,
    template: "affiliate-withdrawal-paid",
  });
}

export async function sendNewsletterWelcomeEmail({
  to,
  name,
  unsubscribeUrl,
}: {
  to: string;
  name?: string;
  unsubscribeUrl: string;
}) {
  const { render } = await import("@react-email/components");
  const NewsletterWelcomeEmail = (await import("@/lib/emails/NewsletterWelcomeEmail")).default;
  const html = await render(NewsletterWelcomeEmail({ name, unsubscribeUrl }));

  await sendEmail({
    to,
    subject: "Welcome to the SmartPrep Station Newsletter!",
    html,
    template: "newsletter-welcome",
  });
}
