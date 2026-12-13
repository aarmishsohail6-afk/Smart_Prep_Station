
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

// 1. Add pendingFilters state and apply/clear functionality
// Find the showFilters state and add pendingFilters below it
code = code.replace(
  `const [showFilters, setShowFilters] = useState(false);`,
  `const [showFilters, setShowFilters] = useState(false);
  const [pendingCategory, setPendingCategory] = useState(category);
  const [pendingMinprice, setPendingMinprice] = useState(minprice);
  const [pendingMaxprice, setPendingMaxprice] = useState(maxprice);
  const [pendingInStock, setPendingInStock] = useState(inStock);`
);

// 2. Add sync effect for when URL params change (keep pending in sync when drawer opens)
const syncEffect = `
  // Sync pending filters with URL when drawer opens
  useEffect(() => {
    if (showFilters) {
      setPendingCategory(category);
      setPendingMinprice(minprice);
      setPendingMaxprice(maxprice);
      setPendingInStock(inStock);
    }
  }, [showFilters]);
`;
// Insert after the main fetch useEffect
code = code.replace(
  `  const hasFilters = category || minprice || maxprice || inStock || search;`,
  syncEffect + `  const hasFilters = category || minprice || maxprice || inStock || search;`
);

// 3. Add applyMobileFilters and clearMobileFilters functions before return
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
code = code.replace(`  return (
    <div className="min-h-screen bg-[#0C064D]">`, filterFunctions + `  return (
    <div className="min-h-screen bg-[#0C064D]">`);

// 4. Replace sidebar category/price/stock inputs to use pending state on mobile
// The issue: on desktop they call updateParam directly; on mobile drawer they should update pending state
// We need to replace the inputs in the aside with dual-function handlers

// Replace category buttons inside aside to use pending state
code = code.replace(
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

code = code.replace(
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

// Replace minprice input
code = code.replace(
  `value={minprice}
                    onChange={(e) => updateParam("minprice", e.target.value)}
                    placeholder="Min"`,
  `value={showFilters ? pendingMinprice : minprice}
                    onChange={(e) => showFilters ? setPendingMinprice(e.target.value) : updateParam("minprice", e.target.value)}
                    placeholder="Min"`
);

// Replace maxprice input
code = code.replace(
  `value={maxprice}
                    onChange={(e) => updateParam("maxprice", e.target.value)}
                    placeholder="Max"`,
  `value={showFilters ? pendingMaxprice : maxprice}
                    onChange={(e) => showFilters ? setPendingMaxprice(e.target.value) : updateParam("maxprice", e.target.value)}
                    placeholder="Max"`
);

// Replace inStock checkbox
code = code.replace(
  `checked={inStock === "true"}
                    onChange={(e) =>
                      updateParam("inStock", e.target.checked ? "true" : "")
                    }`,
  `checked={(showFilters ? pendingInStock : inStock) === "true"}
                    onChange={(e) =>
                      showFilters ? setPendingInStock(e.target.checked ? "true" : "") : updateParam("inStock", e.target.checked ? "true" : "")
                    }`
);

// 5. Add Apply/Clear buttons at the bottom of the aside, before </div></aside>
code = code.replace(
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

fs.writeFileSync(file, code);

