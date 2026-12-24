# Update pack - apply guide

1. Unzip over the project root (keeps folder structure).
2. DATABASE (new column orders.isExpress):
     npx prisma migrate deploy     # dev: npx prisma migrate dev     (or: npx prisma db push)
     npx prisma generate
3. Restart `npm run dev` / redeploy.

## Admin > Settings > Shipping
- "Shipping method" card (Save shipping settings): Area-based OR Fixed fee (default Rs 350);
  Express Delivery on/off + fee (default Rs 100).
- "Free Shipping Threshold (PKR)" now WORKS (0 = no free shipping). Save with the page's Save button.
  It drives: order total (server), cart drawers, order summary, and the banners/announcement text
  ("Free delivery above ..."). Until an admin saves a value the default stays Rs 5,000.
- "Default Shipping Cost (PKR)" removed (did nothing).

## Express Delivery (checkout > Shipping step)
- Circle option with rocket icon; fee from admin setting is added INTO shipping charges.
- "Express Delivery" subtext in summary, review, receipt, confirmation, track, account, admin order, invoice, email.
- Estimated delivery: express = order date + 5 days ("Within 5 days"). Admin CSV export has a "Delivery Type" column.

## Standard delivery estimate: order date + 9 days (label "7-10 business days").

## Other
- Fixed fee mode: area still required + map pin; area list shows no prices; server enforces the fee.
- Checkout loads delivery areas from /api/delivery-areas (uploaded CSV now applies).
- Grade variants display IX, X, XI, XII. "Create an account" checkbox replaced by a plain tip line.
