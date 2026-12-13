
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", "utf8");

code = code.replace(
  "setNavTop(Math.max(64, 100 - window.scrollY));",
  "const header = document.querySelector(\"header\");\n      if (header) {\n        setNavTop(header.getBoundingClientRect().bottom);\n      } else {\n        setNavTop(Math.max(64, 100 - window.scrollY));\n      }"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", code);

