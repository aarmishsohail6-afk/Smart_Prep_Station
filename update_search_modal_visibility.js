
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(
  /isSearchOpen \? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"/,
  `isSearchOpen ? "opacity-100" : "opacity-0 pointer-events-none"`
);

fs.writeFileSync(file, code);

