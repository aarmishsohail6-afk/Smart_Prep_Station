
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

// We need to add state for sort dropdown open/close
code = code.replace(
  "const [showFilters, setShowFilters] = useState(false);",
  `const [showFilters, setShowFilters] = useState(false);\n  const [sortOpen, setSortOpen] = useState(false);`
);

// We need to replace the <select> with a custom dropdown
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

const newDropdown = `<div className="relative">
                <button
                  onClick={() => setSortOpen(!sortOpen)}
                  onBlur={() => setTimeout(() => setSortOpen(false), 200)}
                  className="flex items-center justify-between w-40 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#F7FF00] transition-colors"
                >
                  <span className="truncate">{SORT_OPTIONS.find(o => o.value === sort)?.label || "Newest First"}</span>
                  <ChevronDown className={\`w-4 h-4 text-[#BFBFBF] shrink-0 transition-transform duration-300 \${sortOpen ? "rotate-180" : ""}\`} />
                </button>
                
                <div
                  className={\`absolute right-0 top-full mt-2 w-48 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-xl shadow-xl overflow-hidden z-50 transition-all duration-200 \${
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

code = code.replace(oldSelect, newDropdown);

fs.writeFileSync(file, code);
console.log("Sort dropdown fixed");

