
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shared/WhatsAppButton.tsx", "utf8");

code = code.replace(
  /\$\{isProductPage \? "hidden md:flex" : "flex"\}/g,
  "${isProductPage ? \\\"bottom-[90px] md:bottom-5 flex\\\" : \\\"bottom-5 flex\\\"}"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shared/WhatsAppButton.tsx", code);

