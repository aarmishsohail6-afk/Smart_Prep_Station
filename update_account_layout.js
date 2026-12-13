
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/layout.tsx", "utf8");

code = code.replace(
  "className=\"max-w-6xl mx-auto px-4 py-8\"",
  "className=\"max-w-6xl mx-auto px-4 py-4 md:py-8\""
);

code = code.replace(
  "className=\"text-2xl font-bold text-white mb-8\"",
  "className=\"text-2xl font-bold text-white mb-4 md:mb-8\""
);

code = code.replace(
  "className=\"flex flex-col md:flex-row gap-8\"",
  "className=\"flex flex-col md:flex-row gap-4 md:gap-8\""
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/account/layout.tsx", code);

