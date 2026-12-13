
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

code = code.replace(
  "<div className=\"max-w-7xl mx-auto px-4 py-4 md:py-8\">",
  "<div className=\"max-w-7xl mx-auto px-4 pt-4 md:pt-8 pb-8\">"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

