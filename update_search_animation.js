
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(
  /isSearchOpen \? "translate-y-0" : "-translate-y-12"/,
  `isSearchOpen ? "translate-y-0" : "-translate-y-24"`
);

fs.writeFileSync(file, code);

