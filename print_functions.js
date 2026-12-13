
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
const lines = fs.readFileSync(file, "utf8").split("\n");
for (let i = 300; i < Math.min(320, lines.length); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}

