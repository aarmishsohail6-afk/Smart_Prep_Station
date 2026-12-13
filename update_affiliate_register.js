
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/affiliate/register/page.tsx", "utf8");

// Card padding
code = code.replace(/p-8/g, "p-5 sm:p-8");

// Promotion channels grid
code = code.replace(/grid grid-cols-2 gap-3/g, "grid grid-cols-1 sm:grid-cols-2 gap-3");

// Button min-height
code = code.replace(/rounded-xl border border-\[rgba\(255,255,255,0\.12\)\]/g, "min-h-[44px] rounded-xl border border-[rgba(255,255,255,0.12)]");
code = code.replace(/rounded-xl bg-\[#F7FF00\]/g, "min-h-[44px] rounded-xl bg-[#F7FF00]");
code = code.replace(/px-4 py-3 rounded-xl border/g, "min-h-[44px] px-4 py-3 rounded-xl border");

// Input min-height
code = code.replace(/py-3 text-sm text-white/g, "py-3 min-h-[44px] text-sm text-white");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/affiliate/register/page.tsx", code);

