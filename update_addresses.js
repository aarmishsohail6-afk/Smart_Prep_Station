
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/addresses/page.tsx", "utf8");

code = code.replace(
  "className=\"flex items-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D] font-bold py-2 px-4 rounded-lg text-sm transition-colors\"",
  "className=\"flex items-center justify-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D] font-bold py-2 px-4 rounded-lg text-sm transition-colors min-h-[44px] w-full sm:w-auto\""
);

// Fix the container holding the Add Address button and the title to wrap or stack on mobile
code = code.replace(
  "className=\"flex items-center justify-between mb-6\"",
  "className=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6\""
);

code = code.replace(
  "className=\"flex items-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:opacity-50 text-[#0C064D] font-bold py-2 px-4 rounded-lg text-sm transition-colors\"",
  "className=\"flex items-center justify-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:opacity-50 text-[#0C064D] font-bold py-2 px-4 rounded-lg text-sm transition-colors min-h-[44px] flex-1\""
);

code = code.replace(
  "className=\"bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors\"",
  "className=\"bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors min-h-[44px] flex-1\""
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/addresses/page.tsx", code);

