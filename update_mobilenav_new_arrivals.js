
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", "utf8");

code = code.replace(
  "{ href: \"/products?sort=newest\", label: \"New Arrivals\", icon: Tag },",
  ""
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", code);

