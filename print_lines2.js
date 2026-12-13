
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
const lines = fs.readFileSync(file, "utf8").split("\n");
for (let i = 270; i <= Math.min(350, lines.length - 1); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}

