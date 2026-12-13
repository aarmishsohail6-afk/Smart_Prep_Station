
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

const startAside = "{showFilters && (";
const endAside = "</aside>";

const startIdx = code.indexOf(startAside);
const endIdx = code.indexOf(endAside) + endAside.length;

if (startIdx !== -1 && endIdx !== -1) {
  code = code.substring(0, startIdx) + code.substring(endIdx);
}

// Remove filter button
const btnStartStr = `<button
              onClick={() => setShowFilters(!showFilters)}`;
const btnEndStr = `Filters
            </button>`;
const bStart = code.indexOf(btnStartStr);
const bEnd = code.indexOf(btnEndStr) + btnEndStr.length;
if (bStart !== -1 && bEnd !== -1) {
    code = code.substring(0, bStart) + code.substring(bEnd);
}

code = code.replace(/<div className="grid grid-cols-2 md:grid-cols-3 gap-4">/g, `<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">`);

fs.writeFileSync(file, code);

