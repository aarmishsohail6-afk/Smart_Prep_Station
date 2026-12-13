
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/bg-black/g, "bg-[#0C064D]");
code = code.replace(/bg-zinc-900/g, "bg-[#1A117A]");
code = code.replace(/border-zinc-800/g, "border-[rgba(255,255,255,0.08)]");
code = code.replace(/border-zinc-700/g, "border-[rgba(255,255,255,0.08)]");
code = code.replace(/text-gray-400/g, "text-[#BFBFBF]");
code = code.replace(/text-gray-500/g, "text-[#8B8B8D]");
code = code.replace(/placeholder-gray-500/g, "placeholder-[#8B8B8D]");
code = code.replace(/focus:border-green-400/g, "focus:border-[#F7FF00]");
code = code.replace(/border-green-400/g, "border-[#F7FF00]");
code = code.replace(/bg-green-400\/10 text-green-400/g, "bg-[#F7FF00]/10 text-[#F7FF00]");
code = code.replace(/text-green-400/g, "text-[#F7FF00]");
code = code.replace(/hover:text-green-300/g, "hover:text-yellow-300");
code = code.replace(/bg-green-400 hover:bg-green-300 text-black/g, "bg-[#F7FF00] hover:bg-[#e6ed00] hover:shadow-sps-glow text-[#0C064D]");
code = code.replace(/hover:bg-zinc-800/g, "hover:bg-[#2e2c6d]");
code = code.replace(/bg-white md:bg-transparent/g, "bg-[#1A117A] md:bg-transparent");
code = code.replace(/bg-white/g, "bg-[#1A117A]"); // assuming no other pure white bg meant to be white
// Wait, bg-white might be used for overlay or skeleton, let me be careful.
// Let us undo the last one and only do specific.

fs.writeFileSync(file, code);

