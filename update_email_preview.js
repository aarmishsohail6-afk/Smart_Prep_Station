
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/api/admin/emails/preview/[template]/route.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/shippingAddress: "House 12/g, `address: "House 12`);
code = code.replace(/orderNumber: "SPS-2026/g, `/* orderNumber: "SPS-2026 */`); // wait, what was the exact issue with orderNumber?

fs.writeFileSync(file, code);

