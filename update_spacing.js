
const fs = require("fs");
const path = require("path");

const componentsDir = "c:/Users/sohail/Desktop/trendify/components/shop";
const files = fs.readdirSync(componentsDir).filter(f => f.endsWith(".tsx"));

for (const file of files) {
  const filePath = path.join(componentsDir, file);
  let code = fs.readFileSync(filePath, "utf8");
  
  if (code.includes("overflow-x-auto")) {
    // Replace `py-4 -mt-4` with `py-12 -my-12`
    const newCode = code.replace(/py-4 -mt-4/g, "py-12 -my-12");
    if (code !== newCode) {
      fs.writeFileSync(filePath, newCode);
      console.log(`Updated ${file}`);
    }
  }
}

