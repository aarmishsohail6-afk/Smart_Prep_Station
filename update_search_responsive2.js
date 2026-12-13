
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";
let code = fs.readFileSync(file, "utf8");

// Fix input classes
code = code.replace(/text-gray-900 text-lg/g, "text-gray-900 text-base md:text-lg");

fs.writeFileSync(file, code);

