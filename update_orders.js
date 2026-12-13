
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/orders/page.tsx", "utf8");

code = code.replace(
  "<div>\\n                  <p className=\"text-white font-medium text-sm font-mono\">",
  "<div className=\"min-w-0 flex-1\">\\n                  <p className=\"text-white font-medium text-sm font-mono truncate\">"
);

code = code.replace(
  "<p className=\"text-[#8B8B8B] text-xs mt-0.5\">",
  "<p className=\"text-[#8B8B8B] text-xs mt-0.5 truncate\">"
);

code = code.replace(
  "<div className=\"flex items-center gap-4\">\\n                <span",
  "<div className=\"flex items-center gap-2 sm:gap-4 shrink-0\">\\n                <span"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/orders/page.tsx", code);

