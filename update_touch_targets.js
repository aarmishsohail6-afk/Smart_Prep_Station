
const fs = require("fs");
const glob = require("glob");

const files = [
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/reviews/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/affiliates/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/customers/page.tsx"
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let code = fs.readFileSync(file, "utf8");
    // Change py-2 to py-2.5 for buttons
    code = code.replace(/px-4 py-2 /g, "px-4 py-2.5 ");
    code = code.replace(/px-3 py-1.5 /g, "px-3 py-2.5 ");
    fs.writeFileSync(file, code);
  }
});

