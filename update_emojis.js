
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

code = code.replace(/Added to Cart! \?\?/g, "Added to Cart!");
// Also fix any other garbled ones
code = code.replace(/Added! \?\?/g, "Added!");
code = code.replace(/Added! \ufffd\ufffd/g, "Added!");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

