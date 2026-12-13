
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/layout/Header.tsx", "utf8");

code = code.replace("className=\"relative z-50 bg-[#0C064D] border-b border-[rgba(255,255,255,0.08)]\"", "className=\"sticky top-0 z-50 bg-[#0C064D] border-b border-[rgba(255,255,255,0.08)]\"");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/layout/Header.tsx", code);

