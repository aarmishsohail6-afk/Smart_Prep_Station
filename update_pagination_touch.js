
const fs = require("fs");
const files = [
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/abandoned-carts/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/activity-log/page.tsx"
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let code = fs.readFileSync(file, "utf8");
    code = code.replace(/px-3 py-1.5 /g, "px-3 py-2.5 ");
    fs.writeFileSync(file, code);
  }
});

