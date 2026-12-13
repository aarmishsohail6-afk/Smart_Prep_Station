const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx", "utf8");

// Add sortOpen state
code = code.replace(
  "const [showFilters, setShowFilters] = useState(false);",
  "const [showFilters, setShowFilters] = useState(false);\n  const [sortOpen, setSortOpen] = useState(false);"
);

// Replace the native select with custom dropdown
const oldSelect = `<div className="relative">
              <select
                value={sort}
                onChange={(e) => updateParam("sort", e.target.value)}
                className="appearance-none bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-2.5 pr-8 text-white text-sm focus:outline-none focus:border-[#F7FF00] cursor-pointer"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BFBFBF] pointer-events-none" />
            </div>`;

const newSelect = `<div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-2 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#F7FF00] cursor-pointer min-w-[160px] justify-between"
              >
                <span>{SORT_OPTIONS.find((o) => o.value === sort)?.label || "Newest First"}</span>
                <ChevronDown className={\`w-4 h-4 text-[#BFBFBF] transition-transform duration-300 \${sortOpen ? "rotate-180" : ""}\`} />
              </button>
              {sortOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-full bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg shadow-xl z-20 overflow-hidden">
                    {SORT_OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => {
                          updateParam("sort", o.value);
                          setSortOpen(false);
                        }}
                        className={\`w-full text-left px-4 py-2.5 text-sm transition-colors \${
                          sort === o.value
                            ? "text-[#F7FF00] bg-[#F7FF00]/10"
                            : "text-[#e2dfff] hover:text-white hover:bg-[#0C064D]"
                        }\`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>`;

// Need to handle \r\n vs \n
const oldSelectNorm = oldSelect.replace(/\n/g, "\r\n");
if (code.includes(oldSelectNorm)) {
  code = code.replace(oldSelectNorm, newSelect);
} else if (code.includes(oldSelect)) {
  code = code.replace(oldSelect, newSelect);
} else {
  // Try a regex approach
  code = code.replace(
    /<select\s+value=\{sort\}[\s\S]*?<\/select>\s*<ChevronDown className="absolute right-2 top-1\/2 -translate-y-1\/2 w-4 h-4 text-\[#BFBFBF\] pointer-events-none" \/>/,
    `<button
                type="button"
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-2 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#F7FF00] cursor-pointer min-w-[160px] justify-between"
              >
                <span>{SORT_OPTIONS.find((o) => o.value === sort)?.label || "Newest First"}</span>
                <ChevronDown className={\`w-4 h-4 text-[#BFBFBF] transition-transform duration-300 \${sortOpen ? "rotate-180" : ""}\`} />
              </button>
              {sortOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-full bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg shadow-xl z-20 overflow-hidden">
                    {SORT_OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => {
                          updateParam("sort", o.value);
                          setSortOpen(false);
                        }}
                        className={\`w-full text-left px-4 py-2.5 text-sm transition-colors \${
                          sort === o.value
                            ? "text-[#F7FF00] bg-[#F7FF00]/10"
                            : "text-[#e2dfff] hover:text-white hover:bg-[#0C064D]"
                        }\`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </>
              )}`
  );
}

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx", code);
console.log("Done!");
