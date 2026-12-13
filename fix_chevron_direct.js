
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx";
let code = fs.readFileSync(file, "utf8");

// Find and fix the expand/collapse icon block 
// Match the exact lines 75-81 content  
const lines = code.split("\n");
let result = [];
let i = 0;
let skip = false;
while (i < lines.length) {
  const line = lines[i];
  if (line.includes("flex items-center gap-2 lg:hidden") && !skip) {
    // Replace this block with animated chevron
    result.push(`        <div className="flex items-center gap-2 lg:hidden">`);
    result.push(`          <ChevronDown className={\`w-4 h-4 text-[#BFBFBF] transition-transform duration-300 \${isExpanded ? "rotate-180" : ""}\`} />`);
    result.push(`        </div>`);
    // Skip lines until we find the closing </div>
    i++;
    let depth = 1;
    while (i < lines.length && depth > 0) {
      if (lines[i].includes("<div")) depth++;
      if (lines[i].includes("</div>")) depth--;
      if (depth > 0) i++;
      else { i++; break; }
    }
    skip = true; // only do this once
    continue;
  }
  result.push(line);
  i++;
}
code = result.join("\n");

fs.writeFileSync(file, code);
console.log("Done!");

