
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/api/admin/emails/preview/[template]/route.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/orderNumber: "SPS-20260618-123456",\s+commissionAmount: 500/g, `productName: "Toothpaste Squeezer Pro",
        commissionAmount: 500`);

fs.writeFileSync(file, code);

