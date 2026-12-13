
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx", "utf8");

code = code.replace(/\[index % 3\]/g, "[current % 3]");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx", code);

