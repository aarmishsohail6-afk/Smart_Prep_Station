
const fs = require("fs");

// ============================================================
// FIX 1: Products page - Sort dropdown (animated chevron)
//         + Apply/Clear buttons in mobile filter
//         + pending state for all filter inputs
// ============================================================
const file1 = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code1 = fs.readFileSync(file1, "utf8");

// 1a. Convert native <select> to custom button dropdown with animation
const oldSort = `<div className="relative">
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

const newSort = `<div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-2 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#F7FF00] cursor-pointer min-w-[140px] justify-between"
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
                        onClick={() => { updateParam("sort", o.value); setSortOpen(false); }}
                        className={\`w-full text-left px-4 py-2.5 text-sm transition-colors \${
                          sort === o.value ? "text-[#F7FF00] bg-[#F7FF00]/10" : "text-[#e2dfff] hover:text-white hover:bg-[#0C064D]"
                        }\`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>`;

code1 = code1.replace(oldSort, newSort);

// 1b. Add sortOpen state
code1 = code1.replace(
  "const [showFilters, setShowFilters] = useState(false);",
  `const [showFilters, setShowFilters] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);`
);

// 1c. Fix category buttons to use pending state when mobile drawer is open
code1 = code1.replace(
  `onClick={() => updateParam("category", "")}
                  className={\`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors \${
                    !category
                      ? "bg-[#F7FF00]/10 text-[#F7FF00]"
                      : "text-[#BFBFBF] hover:text-white hover:bg-[#2e2c6d]"
                  }\`}`,
  `onClick={() => showFilters ? setPendingCategory("") : updateParam("category", "")}
                  className={\`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors \${
                    (showFilters ? pendingCategory : category) === ""
                      ? "bg-[#F7FF00]/10 text-[#F7FF00]"
                      : "text-[#BFBFBF] hover:text-white hover:bg-[#2e2c6d]"
                  }\`}`
);

code1 = code1.replace(
  `onClick={() => updateParam("category", cat.slug)}
                    className={\`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors \${
                      category === cat.slug
                        ? "bg-[#F7FF00]/10 text-[#F7FF00]"
                        : "text-[#BFBFBF] hover:text-white hover:bg-[#2e2c6d]"
                    }\`}`,
  `onClick={() => showFilters ? setPendingCategory(cat.slug) : updateParam("category", cat.slug)}
                    className={\`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors \${
                      (showFilters ? pendingCategory : category) === cat.slug
                        ? "bg-[#F7FF00]/10 text-[#F7FF00]"
                        : "text-[#BFBFBF] hover:text-white hover:bg-[#2e2c6d]"
                    }\`}`
);

// 1d. Fix price inputs to use pending state
code1 = code1.replace(
  `value={minprice}
                  onChange={(e) => updateParam("minprice", e.target.value)}
                  placeholder="Min"`,
  `value={showFilters ? pendingMinprice : minprice}
                  onChange={(e) => showFilters ? setPendingMinprice(e.target.value) : updateParam("minprice", e.target.value)}
                  placeholder="Min"`
);

code1 = code1.replace(
  `value={maxprice}
                  onChange={(e) => updateParam("maxprice", e.target.value)}
                  placeholder="Max"`,
  `value={showFilters ? pendingMaxprice : maxprice}
                  onChange={(e) => showFilters ? setPendingMaxprice(e.target.value) : updateParam("maxprice", e.target.value)}
                  placeholder="Max"`
);

// 1e. Fix inStock checkbox
code1 = code1.replace(
  `checked={inStock === "true"}
                  onChange={(e) =>
                    updateParam("inStock", e.target.checked ? "true" : "")
                  }`,
  `checked={(showFilters ? pendingInStock : inStock) === "true"}
                  onChange={(e) =>
                    showFilters ? setPendingInStock(e.target.checked ? "true" : "") : updateParam("inStock", e.target.checked ? "true" : "")
                  }`
);

// 1f. Add Apply/Clear buttons before </div></aside>
code1 = code1.replace(
  `            </div>
          </aside>`,
  `
              {/* Mobile Apply/Clear Buttons */}
              <div className="flex gap-3 pt-4 border-t border-[rgba(255,255,255,0.08)] md:hidden">
                <button
                  onClick={clearMobileFilters}
                  className="flex-1 py-2.5 rounded-xl border border-[rgba(255,255,255,0.12)] text-[#BFBFBF] text-sm font-medium hover:border-white hover:text-white transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={applyMobileFilters}
                  className="flex-1 py-2.5 rounded-xl bg-[#F7FF00] text-[#0C064D] font-bold text-sm hover:bg-[#e6ed00] transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </aside>`
);

fs.writeFileSync(file1, code1);

// ============================================================
// FIX 2: Track order status tracker - fix overflow on mobile
// ============================================================
const file2 = "c:/Users/sohail/Desktop/trendify/app/(shop)/track-order/page.tsx";
let code2 = fs.readFileSync(file2, "utf8");

// Make status labels smaller and handle overflow 
code2 = code2.replace(
  `<div className="flex items-center justify-between">
                  {STATUS_FLOW.map((status, index) => {
                    const isDone = index <= currentStatusIndex;
                    return (
                      <div key={status} className="flex items-center flex-1">
                        <div className="flex flex-col items-center">
                          <div
                            className={\`w-8 h-8 rounded-full flex items-center justify-center text-xs \${
                              isDone ? "bg-[#F7FF00] text-[#0C064D]" : "bg-[#232161] text-[#8B8B8B]"
                            }\`}
                          >
                            {isDone ? <Check className="w-4 h-4" /> : index + 1}
                          </div>
                          <span
                            className={\`text-xs mt-1.5 text-center \${
                              isDone ? "text-white" : "text-[#8B8B8B]"
                            }\`}
                          >
                            {status}
                          </span>
                        </div>
                        {index < STATUS_FLOW.length - 1 && (
                          <div
                            className={\`flex-1 h-0.5 mx-1 \${
                              index < currentStatusIndex ? "bg-[#F7FF00]" : "bg-[#232161]"
                            }\`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>`,
  `<div className="flex items-center justify-between">
                  {STATUS_FLOW.map((status, index) => {
                    const isDone = index <= currentStatusIndex;
                    return (
                      <div key={status} className="flex items-center flex-1 min-w-0">
                        <div className="flex flex-col items-center min-w-0 flex-shrink-0">
                          <div
                            className={\`w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 \${
                              isDone ? "bg-[#F7FF00] text-[#0C064D]" : "bg-[#232161] text-[#8B8B8B]"
                            }\`}
                          >
                            {isDone ? <Check className="w-3.5 h-3.5" /> : index + 1}
                          </div>
                          <span
                            className={\`text-[10px] mt-1 text-center leading-tight whitespace-nowrap \${
                              isDone ? "text-white" : "text-[#8B8B8B]"
                            }\`}
                          >
                            {status}
                          </span>
                        </div>
                        {index < STATUS_FLOW.length - 1 && (
                          <div
                            className={\`flex-1 h-0.5 mx-0.5 \${
                              index < currentStatusIndex ? "bg-[#F7FF00]" : "bg-[#232161]"
                            }\`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>`
);

fs.writeFileSync(file2, code2);

console.log("All fixes applied!");

