
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

code = code.replace(
  /: hasVariantGroups && !allGroupsSelected\s*\?\s*"Select Options"/g,
  ""
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

