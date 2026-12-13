
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
const lines = fs.readFileSync(file, "utf8").split("\n");
for (let i = 155; i <= 280; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}

