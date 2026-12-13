
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx";
const lines = fs.readFileSync(file, "utf8").split("\n");
for (let i = 70; i < Math.min(85, lines.length); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}

