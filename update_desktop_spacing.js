
const fs = require("fs");
const path = require("path");

const componentsDir = "c:/Users/sohail/Desktop/trendify/components/shop";
const files = fs.readdirSync(componentsDir).filter(f => f.endsWith(".tsx"));

for (const file of files) {
  const filePath = path.join(componentsDir, file);
  let code = fs.readFileSync(filePath, "utf8");
  
  if (code.includes("py-12 -my-12")) {
    const newCode = code.replace(/py-12 -my-12/g, "py-12 -my-12 sm:py-0 sm:my-0");
    if (code !== newCode) {
      fs.writeFileSync(filePath, newCode);
      console.log(`Updated ${file}`);
    }
  }
}

