
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

// 1. Remove duplicate sortOpen
code = code.replace("  const [sortOpen, setSortOpen] = useState(false);\n  const [sortOpen, setSortOpen] = useState(false);", "  const [sortOpen, setSortOpen] = useState(false);");

// 2. Add applyMobileFilters before return
if (!code.includes("function applyMobileFilters")) {
  const returnIndex = code.indexOf("  return (\n    <div className=\"min-h-screen");
  if (returnIndex !== -1) {
    const filterFunctions = `
  function applyMobileFilters() {
    const params = new URLSearchParams(searchParams.toString());
    if (pendingCategory) params.set("category", pendingCategory); else params.delete("category");
    if (pendingMinprice) params.set("minprice", pendingMinprice); else params.delete("minprice");
    if (pendingMaxprice) params.set("maxprice", pendingMaxprice); else params.delete("maxprice");
    if (pendingInStock) params.set("inStock", pendingInStock); else params.delete("inStock");
    params.set("page", "1");
    router.push("?" + params.toString());
    setShowFilters(false);
  }

  function clearMobileFilters() {
    setPendingCategory("");
    setPendingMinprice("");
    setPendingMaxprice("");
    setPendingInStock("");
  }

`;
    code = code.substring(0, returnIndex) + filterFunctions + code.substring(returnIndex);
  }
}

// 3. Replace the native <select> for sort
const selectStart = code.indexOf("<select");
const selectEnd = code.indexOf("</select>");
if (selectStart !== -1 && selectEnd !== -1) {
  // Find the end of the relative div
  const divStart = code.lastIndexOf("<div className=\"relative\">", selectStart);
  // find the closing div of this block by searching for the ChevronDown
  const chevronStr = "<ChevronDown className=\"absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BFBFBF] pointer-events-none\" />";
  const chevronIdx = code.indexOf(chevronStr, selectEnd);
  
  if (divStart !== -1 && chevronIdx !== -1) {
    const divEnd = code.indexOf("</div>", chevronIdx) + 6;
    
    const newDropdown = `<div className="relative z-40">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                onBlur={() => setTimeout(() => setSortOpen(false), 200)}
                className="flex items-center justify-between w-48 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#F7FF00] transition-colors"
              >
                <span className="truncate">{SORT_OPTIONS.find(o => o.value === sort)?.label || "Newest First"}</span>
                <ChevronDown className={\`w-4 h-4 text-[#BFBFBF] shrink-0 transition-transform duration-300 \${sortOpen ? "rotate-180" : ""}\`} />
              </button>
              
              <div
                className={\`absolute right-0 top-full mt-2 w-48 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-xl shadow-xl overflow-hidden transition-all duration-200 \${
                  sortOpen ? "opacity-100 translate-y-0 visible" : "opacity-0 -translate-y-2 invisible"
                }\`}
              >
                {SORT_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => {
                      updateParam("sort", o.value);
                      setSortOpen(false);
                    }}
                    className={\`w-full text-left px-4 py-2.5 text-sm transition-colors \${
                      sort === o.value
                        ? "bg-[#F7FF00]/10 text-[#F7FF00]"
                        : "text-[#BFBFBF] hover:text-white hover:bg-[#2e2c6d]"
                    }\`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>`;
            
    code = code.substring(0, divStart) + newDropdown + code.substring(divEnd);
  }
}

fs.writeFileSync(file, code);
console.log("Rewritten!");

