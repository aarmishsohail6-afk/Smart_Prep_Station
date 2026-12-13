
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(admin)/admin/coupons/page.tsx", "utf8");

code = code.replace(/<div className="flex items-center justify-between">/g, "<div className=\"flex flex-wrap items-center justify-between gap-4\">");
code = code.replace(/<div className="grid grid-cols-2 gap-3">/g, "<div className=\"grid grid-cols-1 sm:grid-cols-2 gap-3\">");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(admin)/admin/coupons/page.tsx", code);

