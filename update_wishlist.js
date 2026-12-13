
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/wishlist/page.tsx", "utf8");

code = code.replace(
  "className=\"flex-1 flex items-center justify-center gap-1.5 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:bg-[#3A2FA0] disabled:text-[#8B8B8B] text-[#0C064D] font-bold py-2 rounded-lg text-xs transition-colors\"",
  "className=\"flex-1 flex items-center justify-center gap-1.5 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:bg-[#3A2FA0] disabled:text-[#8B8B8B] text-[#0C064D] font-bold py-2 rounded-lg text-xs transition-colors min-h-[44px]\""
);

code = code.replace(
  "className=\"w-9 h-9 flex items-center justify-center text-[#BFBFBF] hover:text-red-400 hover:bg-[#1A117A] rounded-lg transition-colors\"",
  "className=\"w-11 h-11 flex items-center justify-center text-[#BFBFBF] hover:text-red-400 hover:bg-[#1A117A] rounded-lg transition-colors\""
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/wishlist/page.tsx", code);

