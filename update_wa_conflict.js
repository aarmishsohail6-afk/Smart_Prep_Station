
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shared/WhatsAppButton.tsx", "utf8");

code = code.replace(
  /fixed bottom-5 right-5/g,
  "fixed right-5"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shared/WhatsAppButton.tsx", code);

