/**
 * Single source of truth for the four policy "books".
 * The wording is the same text that previously lived in each page.tsx.
 */

export type PolicySlug = "returns" | "shipping" | "privacy" | "terms";

export interface PolicySection {
  title: string;
  body: string[];
}

export interface Policy {
  slug: PolicySlug;
  /** Route the book lives at (kept identical to the existing URLs). */
  href: string;
  /** Short label for the pager tabs. */
  tab: string;
  /** Printed on the 3D cover, one entry per line ("X" / "Policy"). */
  coverLines: [string, string];
  /** One short line printed under the title on the cover. */
  blurb: string;
  /** Title shown on the first page of the open book (the page <h1>). */
  title: string;
  /** Highlighted word(s) of the title (marker-pen accent). */
  titleAccent: string;
  /** Browser tab title. */
  documentTitle: string;
  /** Optional unnumbered statement shown in a callout before section 1. */
  lead?: PolicySection;
  sections: PolicySection[];
}

export const POLICIES: Policy[] = [
  {
    slug: "returns",
    href: "/refund-policy",
    tab: "Returns",
    coverLines: ["Returns", "Policy"],
    blurb: "Cancellations, final sales and how to reach us.",
    title: "Return and Refund Policy",
    titleAccent: "Refund Policy",
    documentTitle: "Return & Refund Policy | Smart Prep Station",
    lead: {
      title: "No Returns and No Refunds Policy",
      body: [
        "Please be advised that all sales are final. We do not offer returns, exchanges, or refunds for any order placed on our website.",
      ],
    },
    sections: [
      {
        title: "Order Cancellation",
        body: [
          "Customers can cancel their order within 2 hours after placing it. Once this 2-hour window has passed, the order is finalized and cannot be canceled or refunded under any circumstances.",
        ],
      },
      {
        title: "Final Sale",
        body: [
          "Outside of the initial 2-hour cancellation window, all items are sold on a non-returnable basis. Once an order is confirmed and the cancellation window has expired, it cannot be canceled or refunded.",
        ],
      },
      {
        title: "Product Inspection",
        body: [
          "We maintain a strict no-return policy. We ensure that all materials are thoroughly inspected and verified before shipment to ensure quality.",
        ],
      },
      {
        title: "Issues with Your Order",
        body: [
          "If you encounter any issues with your order or have concerns about the items received, please contact our support team within 24 hours of delivery.",
        ],
      },
      {
        title: "Contact Us",
        body: [
          "If you have any questions about our Return and Refund Policy, please contact us at smartprepstation@gmail.com before making a purchase.",
        ],
      },
    ],
  },
  {
    slug: "shipping",
    href: "/shipping-policy",
    tab: "Shipping",
    coverLines: ["Shipping", "Policy"],
    blurb: "Processing, delivery times and tracking.",
    title: "Shipping and Service Policy",
    titleAccent: "Service Policy",
    documentTitle: "Shipping & Service Policy | Smart Prep Station",
    sections: [
      {
        title: "Order Processing",
        body: [
          "All orders are processed within 1-3 business days. Orders are not shipped or delivered on weekends or holidays.",
        ],
      },
      {
        title: "Shipping Timelines",
        body: [
          "We ship all materials via reputable courier services. The expected shipping time for all orders is approximately 7-10 business days.",
          "Please note that these are estimated delivery times. While we strive to deliver your order as quickly as possible, actual delivery dates may vary based on your location and courier schedules.",
        ],
      },
      {
        title: "Delays",
        body: [
          "In the event of any significant delay in the shipment of your order (due to high volume, logistical issues, or other unforeseen circumstances), you will be notified promptly via email.",
        ],
      },
      {
        title: "Shipment Confirmation and Tracking",
        body: [
          "You will receive a shipment confirmation email once your order has shipped containing your tracking number(s). The tracking number will be active within 24 hours.",
        ],
      },
      {
        title: "Service Quality",
        body: [
          "We are committed to providing high-quality educational resources. If you encounter any issues with our service or materials, please reach out to our customer support team for assistance.",
        ],
      },
      {
        title: "International Shipping",
        body: [
          "We currently only offer shipping within Pakistan. We do not offer international shipping for physical products.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    href: "/privacy",
    tab: "Privacy",
    coverLines: ["Privacy", "Policy"],
    blurb: "What we collect, why, and how it is protected.",
    title: "Privacy Policy",
    titleAccent: "Policy",
    documentTitle: "Privacy Policy | Smart Prep Station",
    sections: [
      {
        title: "Information We Collect",
        body: [
          "When you use Smart Prep Station, we collect information you provide directly, such as your name, email address, phone number, shipping address, and payment details necessary to process your orders. We also automatically collect certain data like your IP address, browser type, and browsing behavior on our site.",
        ],
      },
      {
        title: "How We Use Your Information",
        body: [
          "We use your information to process orders, communicate with you about your purchases, send promotional emails (which you can opt out of anytime), improve our products and services, and prevent fraudulent activity.",
        ],
      },
      {
        title: "Sharing Your Information",
        body: [
          "We do not sell your personal information to third parties. We may share your data with trusted service providers (such as payment processors and delivery partners) solely for the purpose of fulfilling your orders.",
        ],
      },
      {
        title: "Cookies",
        body: [
          "We use cookies to enhance your browsing experience, remember your cart items, and analyze site traffic. You can disable cookies in your browser settings, though this may affect site functionality.",
        ],
      },
      {
        title: "Data Security",
        body: [
          "We implement industry-standard security measures including encrypted passwords, secure payment processing, and restricted access to personal data to protect your information from unauthorized access.",
        ],
      },
      {
        title: "Your Rights",
        body: [
          "You have the right to access, correct, or delete your personal information at any time. You can manage most of this directly from your account settings, or contact us at smartprepstation@gmail.com for assistance.",
        ],
      },
      {
        title: "Changes to This Policy",
        body: [
          "We may update this privacy policy from time to time. Any changes will be posted on this page with an updated revision date.",
        ],
      },
      {
        title: "Contact Us",
        body: [
          "If you have any questions about this Privacy Policy, please contact us at smartprepstation@gmail.com.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    href: "/terms",
    tab: "Terms",
    coverLines: ["Terms &", "Conditions"],
    blurb: "The rules for using our website and services.",
    title: "Terms & Conditions",
    titleAccent: "Conditions",
    documentTitle: "Terms & Conditions | Smart Prep Station",
    sections: [
      {
        title: "Acceptance of Terms",
        body: [
          "By accessing and using Smart Prep Station, you accept and agree to be bound by these Terms and Conditions. If you do not agree, please do not use our website or services.",
        ],
      },
      {
        title: "Use of Website",
        body: [
          "You agree to use Smart Prep Station only for lawful purposes and in a way that does not infringe the rights of others or restrict their use and enjoyment of the site.",
        ],
      },
      {
        title: "Product Information",
        body: [
          "We strive to display accurate product descriptions, images, and pricing. However, we do not warrant that product descriptions or other content is completely error-free. Colors may vary slightly due to screen settings.",
        ],
      },
      {
        title: "Pricing and Payment",
        body: [
          "All prices are listed in Pakistani Rupees (PKR) and are subject to change without notice. Payment must be completed in full before order processing, except for Cash on Delivery orders.",
        ],
      },
      {
        title: "Order Acceptance",
        body: [
          "We reserve the right to refuse or cancel any order for reasons including but not limited to product availability, errors in pricing, or suspected fraudulent activity.",
        ],
      },
      {
        title: "Intellectual Property",
        body: [
          "All content on Smart Prep Station, including logos, text, graphics, and images, is the property of Smart Prep Station and protected by applicable copyright and trademark laws.",
        ],
      },
      {
        title: "Limitation of Liability",
        body: [
          "Smart Prep Station shall not be liable for any indirect, incidental, or consequential damages arising from the use of our website or products.",
        ],
      },
      {
        title: "Governing Law",
        body: [
          "These Terms and Conditions are governed by the laws of Pakistan. Any disputes shall be subject to the exclusive jurisdiction of the courts of Pakistan.",
        ],
      },
      {
        title: "Contact Us",
        body: [
          "For any questions regarding these Terms, please contact us at smartprepstation@gmail.com.",
        ],
      },
    ],
  },
];

export function policyIndex(slug: PolicySlug): number {
  const i = POLICIES.findIndex((p) => p.slug === slug);
  return i < 0 ? 0 : i;
}

export function policyIndexByPath(pathname: string): number {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return POLICIES.findIndex((p) => p.href === clean);
}

/** Same format the old pages used for "Last updated". Call on the server. */
export function formatUpdated(date: Date = new Date()): string {
  return date.toLocaleDateString("en-PK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * How many numbered sections go on the left page of the open spread. The
 * left page also carries the title block (and the lead callout), so it takes
 * fewer sections. A character-count estimate keeps both pages similar in length.
 */
export function leftSectionCount(policy: Policy): number {
  const weight = (s: PolicySection) =>
    70 + s.body.reduce((n, p) => n + p.length, 0);
  const header = 330 + (policy.lead ? 90 + policy.lead.body.join("").length : 0);
  const total = policy.sections.reduce((n, s) => n + weight(s), 0);
  let best = 1;
  let bestGap = Infinity;
  let left = header;
  for (let k = 1; k < policy.sections.length; k++) {
    left += weight(policy.sections[k - 1]);
    const right = total + header - left;
    const gap = Math.abs(left - right);
    if (gap < bestGap) {
      bestGap = gap;
      best = k;
    }
  }
  return best;
}
