
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/orders/page.tsx", "utf8");

code = code.replace(
  "className={`text-xs font-medium px-2.5 py-1 rounded-full ${",
  "className={`hidden sm:inline-block text-xs font-medium px-2.5 py-1 rounded-full ${"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/orders/page.tsx", code);

