
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/orders/[id]/page.tsx", "utf8");

code = code.replace(
  "className={`text-xs mt-1.5 text-center ${",
  "className={`text-[10px] sm:text-xs mt-1.5 text-center ${"
);

code = code.replace(
  "className=\"flex items-center gap-2 border border-[#3A2FA0] hover:border-zinc-500 text-[#e2dfff] hover:text-white font-medium py-2.5 px-5 rounded-xl text-sm transition-colors\"",
  "className=\"flex items-center justify-center gap-2 border border-[#3A2FA0] hover:border-zinc-500 text-[#e2dfff] hover:text-white font-medium py-2.5 px-5 rounded-xl text-sm transition-colors w-full sm:w-auto\""
);

code = code.replace(
  "className=\"flex items-center gap-2 border border-red-500/20 text-red-400 hover:bg-red-500/10 font-medium py-2.5 px-5 rounded-xl text-sm transition-colors\"",
  "className=\"flex items-center justify-center gap-2 border border-red-500/20 text-red-400 hover:bg-red-500/10 font-medium py-2.5 px-5 rounded-xl text-sm transition-colors w-full sm:w-auto\""
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/orders/[id]/page.tsx", code);

