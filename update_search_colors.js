
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";
let code = fs.readFileSync(file, "utf8");

// Change close button X to navy
code = code.replace(/text-\\[#00a651\\]/g, "text-[#0C064D]");

// Change search input focus border to yellow
code = code.replace(/border-\\[#00a651\\]/g, "border-[#F7FF00]");

// Change search button to yellow with navy text
code = code.replace(/bg-\\[#00a651\\] hover:bg-\\[#008f45\\] text-white/g, "bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D]");

// Change the background wrapper for the dropdown to be transparent without a box
code = code.replace(/className={\`w-full mt-8 bg-\\[#1A117A\\]\\/95 border border-\\[rgba\\(255,255,255,0\\.08\\)\\] rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 ease-out \\\${/, 
\`className={\\\`w-full mt-8 transition-all duration-500 ease-out \\\${\`);

// Also maybe adjust the inner hovers and backgrounds so they are fully transparent/invisible box
// Products list: remove bg-[#232161] from product cards if they want it flat on the background, 
// actually the design has no box at all for "Recent" and "Popular". 
// I will keep the text clean.
code = code.replace(/bg-\\[#232161\\]/g, "bg-white/10"); 
code = code.replace(/border-\\[rgba\\(255,255,255,0\\.08\\)\\]/g, "border-white/20");

fs.writeFileSync(file, code);

