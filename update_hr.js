
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

const quantityStr = "{!isOutOfStock && (\\n                <div className=\\\"flex items-center gap-3\\\">\\n                  <p className=\\\"text-white font-medium\\\">Quantity:</p>";

if (code.includes("{!isOutOfStock && (\\n                <div className=\\\"flex items-center gap-3\\\">")) {
  code = code.replace("{!isOutOfStock && (\n                <div className=\"flex items-center gap-3\">", "<hr className=\"border-[rgba(255,255,255,0.12)] my-6\" />\n                {!isOutOfStock && (\n                <div className=\"flex items-center gap-3\">");
  fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);
}

