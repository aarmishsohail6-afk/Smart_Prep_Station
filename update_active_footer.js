
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(
  `const isActive = pathname === link.href || pathname === link.href.split("?")[0];`,
  `const isActive = pathname === link.href;`
);

fs.writeFileSync(file, code);

