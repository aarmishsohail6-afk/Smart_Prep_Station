
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shared/WhatsAppButton.tsx", "utf8");

code = code.replace(/\\"/g, "\"");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shared/WhatsAppButton.tsx", code);

