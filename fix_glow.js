
const fs = require("fs");
const path = require("path");

const componentsDir = "c:/Users/sohail/Desktop/trendify/components/shop";
const files = fs.readdirSync(componentsDir).filter(f => f.endsWith(".tsx"));

for (const file of files) {
  const filePath = path.join(componentsDir, file);
  let code = fs.readFileSync(filePath, "utf8");
  
  if (code.includes("overflow-x-auto")) {
    // Replace `pb-4` with `py-4 -mt-4`
    const newCode = code.replace(/pb-4 -mx-5 px-5/g, "py-4 -mt-4 -mx-5 px-5");
    if (code !== newCode) {
      fs.writeFileSync(filePath, newCode);
      console.log(`Updated ${file}`);
    }
  }
}

