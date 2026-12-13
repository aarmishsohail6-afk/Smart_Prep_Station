
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/password/page.tsx", "utf8");

code = code.replace(
  "className=\"flex items-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:opacity-50 text-[#0C064D] font-bold py-3 px-6 rounded-full hover:shadow-sps-glow transition-colors\"",
  "className=\"flex items-center justify-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:opacity-50 text-[#0C064D] font-bold py-3 px-6 rounded-full hover:shadow-sps-glow transition-colors w-full sm:w-auto\""
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/password/page.tsx", code);

