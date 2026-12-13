
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

code = code.replace(/<div className="flex flex-col gap-3 mt-8">/, "<hr className=\"border-[rgba(255,255,255,0.12)] my-6\" />\n              <div className=\"flex flex-col gap-3 mt-8\">");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

