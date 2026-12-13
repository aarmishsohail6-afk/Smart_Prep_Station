
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx";
let code = fs.readFileSync(file, "utf8");

// Replace separate ChevronDown/ChevronUp with single animated ChevronDown
code = code.replace(
  `<div className="flex items-center gap-2 lg:hidden">
          {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-[#BFBFBF]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#BFBFBF]" />
            )}
          </div>`,
  `<div className="flex items-center gap-2 lg:hidden">
            <ChevronDown className={\`w-4 h-4 text-[#BFBFBF] transition-transform duration-300 \${isExpanded ? "rotate-180" : ""}\`} />
          </div>`
);

// Remove ChevronUp import if present
code = code.replace(/, ChevronUp,/, ",");
code = code.replace(/ChevronUp, /, "");

fs.writeFileSync(file, code);

