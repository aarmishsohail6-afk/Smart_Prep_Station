
const fs = require("fs");
const files = [
  "c:/Users/sohail/Desktop/trendify/app/(shop)/account/orders/[id]/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(shop)/order-confirmation/[orderId]/page.tsx"
];

for (const file of files) {
  if (fs.existsSync(file)) {
    let code = fs.readFileSync(file, "utf8");
    code = code.replace(/A- \{formatPrice/g, "× {formatPrice");
    fs.writeFileSync(file, code);
  }
}

