
const fs = require("fs");
const files = [
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/categories/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/coupons/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/customers/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/inventory/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/newsletter/page.tsx",
  "c:/Users/sohail/Desktop/trendify/app/(admin)/admin/orders/page.tsx",
];

files.forEach(file => {
  let code = fs.readFileSync(file, "utf8");
  if (!code.includes("className=\"overflow-x-auto w-full\"")) {
    code = code.replace(/<table/g, "<div className=\"overflow-x-auto w-full\">\n          <table");
    code = code.replace(/<\/table>/g, "</table>\n        </div>");
    fs.writeFileSync(file, code);
    console.log("Updated", file);
  }
});

