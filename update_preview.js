
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/api/admin/emails/preview/[template]/route.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/\/\* orderNumber: "SPS-2026 \*\//g, `orderNumber: "SPS-2026`);

fs.writeFileSync(file, code);

