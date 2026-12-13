
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

// Remove Filter toggle button
code = code.replace(/<button\\s*onClick=\{[^}]+\}\\s*className=\{\`flex items-center gap-2[^>]*>\\s*<SlidersHorizontal[^>]*>\\s*Filters\\s*<\\/button>/g, "");

// Remove aside and overlay
const overlayStart = `{showFilters && (`;
const overlayRegex = /\{showFilters && \\([\\s\\S]*?<aside[\\s\\S]*?<\\/aside>/;
code = code.replace(overlayRegex, "");

// Increase grid columns since sidebar is gone
code = code.replace(/<div className="grid grid-cols-2 md:grid-cols-3 gap-4">/g, `<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">`);

fs.writeFileSync(file, code);

