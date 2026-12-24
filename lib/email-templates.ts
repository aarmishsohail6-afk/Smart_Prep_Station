import { render } from "@react-email/components";
import WelcomeEmail from "@/lib/emails/WelcomeEmail";
import VerifyEmailEmail from "@/lib/emails/VerifyEmailEmail";
import OrderConfirmationEmail from "@/lib/emails/OrderConfirmationEmail";
import OrderStatusEmail from "@/lib/emails/OrderStatusEmail";
import ShippingNotificationEmail from "@/lib/emails/ShippingNotificationEmail";
import PasswordResetEmail from "@/lib/emails/PasswordResetEmail";
import { sendEmail } from "@/lib/email";

const SITE_NAME = "Smart Prep Station";
const SITE_URL = process.env.NEXTAUTH_URL || "http://localhost:3000";
const BRAND_COLOR = "#3d6a43";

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
    subject: `${otp} is your Smart Prep Station verification code`,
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
    subject: "Reset your Smart Prep Station password",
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
  isExpress,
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
  isExpress?: boolean;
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
      isExpress: isExpress ?? false,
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
  estimatedDelivery,
}: {
  to: string;
  customerName: string;
  orderNumber: string;
  estimatedDelivery: string;
}) {
  const trackUrl = `${process.env.NEXTAUTH_URL}/track-order`;

  const html = await render(
    ShippingNotificationEmail({
      customerName,
      orderNumber,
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
    subject: "Welcome to Smart Prep Station!",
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
        `<tr><td style="padding:8px 0;color:#2a2521;border-bottom:1px dashed #e4dccd;">${item.productName} (x${item.quantity})</td><td style="padding:8px 0;text-align:right;color:#2a2521;">Rs. ${item.total.toLocaleString()}</td></tr>`
    )
    .join("");

  const html = `
    <div style="background:#f3ede3;padding:32px 12px;font-family:Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#fbf8f1;border:1px solid #e4dccd;border-radius:26px;overflow:hidden;">
        <div style="padding:30px 24px 24px;text-align:center;border-bottom:1px solid #e4dccd;">
          <img src="cid:sps-logo" alt="Smart Prep Station" width="190" style="display:block;margin:0 auto;width:190px;max-width:100%;height:auto;border:0;font-family:Newsreader,Georgia,serif;font-size:21px;line-height:55px;letter-spacing:-0.02em;color:#2a2521;text-align:center;">
          <p style="margin:16px 0 0;color:#9c4a2f;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;font-weight:500;">New order received</p>
        </div>
        <div style="padding:32px 28px;">
          <div style="background:#f3ede3;border-radius:18px;padding:16px;margin-bottom:22px;text-align:center;">
            <p style="margin:0;color:#7b7166;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;">Order number</p>
            <p style="margin:6px 0 0;color:#9c4a2f;font-family:Newsreader,Georgia,serif;font-size:24px;">${orderNumber}</p>
          </div>

          <h3 style="color:#2a2521;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:18px;margin:0 0 8px;">Customer details</h3>
          <p style="color:#5a5148;margin:4px 0;font-size:14px;">${customerName}</p>
          <p style="color:#5a5148;margin:4px 0;font-size:14px;">${customerEmail}</p>
          <p style="color:#5a5148;margin:4px 0;font-size:14px;">${customerPhone}</p>

          <h3 style="color:#2a2521;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:18px;margin:22px 0 8px;">Shipping address</h3>
          <p style="color:#5a5148;margin:4px 0;font-size:14px;">${shippingAddress}</p>

          <h3 style="color:#2a2521;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:18px;margin:22px 0 8px;">Items</h3>
          <table style="width:100%;border-collapse:collapse;">
            ${itemsHtml}
          </table>

          <div style="margin-top:16px;padding-top:16px;border-top:1px solid #e4dccd;text-align:right;">
            <p style="color:#2a2521;font-family:Newsreader,Georgia,serif;font-size:22px;margin:0;">Total: Rs. ${total.toLocaleString()}</p>
          </div>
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

  const checkoutUrl = `${process.env.NEXTAUTH_URL}/checkout`;

  const html = await render(
    AbandonedCartEmail({ customerName, items, cartTotal, checkoutUrl })
  );

  await sendEmail({
    to,
    subject: "You left something behind! Complete your order",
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
    subject: "You Earned a Commission!",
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
    subject: "Your withdrawal has been processed - Smart Prep Station",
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
    subject: "Welcome to the Smart Prep Station Newsletter!",
    html,
    template: "newsletter-welcome",
  });
}
