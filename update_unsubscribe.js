
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/newsletter/unsubscribe/page.tsx", "utf8");

// SPS theme updates
code = code.replace(/text-green-400/g, "text-[#F7FF00]");
code = code.replace(/hover:bg-green-300/g, "hover:bg-[#e6ed00]");
code = code.replace(/bg-\[#0C064D\] rounded-full flex/g, "bg-[#1A117A] rounded-full flex");
code = code.replace(/text-black/g, "text-[#0C064D]");
code = code.replace(/text-gray-400/g, "text-[#BFBFBF]");
code = code.replace(/text-gray-500/g, "text-[#8B8B8B]");
code = code.replace(/text-gray-300/g, "text-white");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/newsletter/unsubscribe/page.tsx", code);

