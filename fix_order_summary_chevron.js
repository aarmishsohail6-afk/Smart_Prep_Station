
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx";
let code = fs.readFileSync(file, "utf8");

// Replace the if/else chevron block with a single animated ChevronDown
const oldBlock = `<div className="flex items-center gap-2 lg:hidden">
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-[#BFBFBF]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#BFBFBF]" />
            )}
          </div>`;

const newBlock = `<div className="flex items-center gap-2 lg:hidden">
            <ChevronDown className={\`w-4 h-4 text-[#BFBFBF] transition-transform duration-300 \${isExpanded ? "rotate-180" : ""}\`} />
          </div>`;

code = code.replace(oldBlock, newBlock);

// Remove ChevronUp from import
code = code.replace("ChevronDown, ChevronUp,", "ChevronDown,");
code = code.replace(", ChevronUp,", ",");
code = code.replace(", ChevronUp}", "}");

fs.writeFileSync(file, code);
console.log("Done!");

