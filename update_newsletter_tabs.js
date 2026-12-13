
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/newsletter/page.tsx";

if (fs.existsSync(file)) {
  let code = fs.readFileSync(file, "utf8");
  code = code.replace(/px-4 py-2 /g, "px-4 py-2.5 ");
  fs.writeFileSync(file, code);
}

