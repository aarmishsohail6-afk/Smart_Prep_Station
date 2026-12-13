
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

// 1. Remove old clearFilters and applyMobileFilters
code = code.replace(/function clearFilters\(\) \{\s*router\.push\("\/products"\);\s*\}/, "");
code = code.replace(/function applyMobileFilters\(\) \{[\s\S]*?setShowFilters\(false\);\s*\}/, "");
code = code.replace(/function clearMobileFilters\(\) \{[\s\S]*?setPendingInStock\(""\);\s*\}/, "");
code = code.replace(/\/\/ Sync pending filters with URL when drawer opens[\s\S]*?\}, \[showFilters\]\);/, "");

// 2. Add new unified filter functions
const newFunctions = `
  // Sync pending filters with URL
  useEffect(() => {
    setPendingCategory(category);
    setPendingMinprice(minprice);
    setPendingMaxprice(maxprice);
    setPendingInStock(inStock);
  }, [category, minprice, maxprice, inStock]);

  function applyFilters() {
    const params = new URLSearchParams(searchParams.toString());
    if (pendingCategory) params.set("category", pendingCategory); else params.delete("category");
    if (pendingMinprice) params.set("minprice", pendingMinprice); else params.delete("minprice");
    if (pendingMaxprice) params.set("maxprice", pendingMaxprice); else params.delete("maxprice");
    if (pendingInStock) params.set("inStock", pendingInStock); else params.delete("inStock");
    params.set("page", "1");
    router.push("/products?" + params.toString());
    setShowFilters(false);
  }

  function clearFilters() {
    setPendingCategory("");
    setPendingMinprice("");
    setPendingMaxprice("");
    setPendingInStock("");
    router.push("/products");
    setShowFilters(false);
  }
`;

const returnIdx = code.indexOf("  return (\n    <div className=\"min-h-screen bg-[#0C064D]\">");
code = code.substring(0, returnIdx) + newFunctions + code.substring(returnIdx);

// 3. Remove "Clear all filters" block at top of sidebar
const clearAllBlockRegex = /\{\/\* Clear Filters \*\/\}[\s\S]*?<\/button>\s*\)\}/;
code = code.replace(clearAllBlockRegex, "");

// 4. Update the category all button
code = code.replace(
  /onClick=\{\(\) => showFilters \? setPendingCategory\(""\) : updateParam\("category", ""\)\}\s*className=\{`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors \$\{\s*\(showFilters \? pendingCategory : category\) === ""/g,
  `onClick={() => setPendingCategory("")}
                    className={\`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors \${
                      pendingCategory === ""`
);

// 5. Update the category items map button
code = code.replace(
  /onClick=\{\(\) => showFilters \? setPendingCategory\(cat\.slug\) : updateParam\("category", cat\.slug\)\}\s*className=\{`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors \$\{\s*\(showFilters \? pendingCategory : category\) === cat\.slug/g,
  `onClick={() => setPendingCategory(cat.slug)}
                      className={\`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors \${
                        pendingCategory === cat.slug`
);

// 6. Update MinPrice
code = code.replace(
  /value=\{showFilters \? pendingMinprice : minprice\}\s*onChange=\{\(e\) => showFilters \? setPendingMinprice\(e\.target\.value\) : updateParam\("minprice", e\.target\.value\)\}/g,
  `value={pendingMinprice}
                    onChange={(e) => setPendingMinprice(e.target.value)}`
);

// 7. Update MaxPrice
code = code.replace(
  /value=\{showFilters \? pendingMaxprice : maxprice\}\s*onChange=\{\(e\) => showFilters \? setPendingMaxprice\(e\.target\.value\) : updateParam\("maxprice", e\.target\.value\)\}/g,
  `value={pendingMaxprice}
                    onChange={(e) => setPendingMaxprice(e.target.value)}`
);

// 8. Update InStock
code = code.replace(
  /checked=\{\(showFilters \? pendingInStock : inStock\) === "true"\}\s*onChange=\{\(e\) =>\s*showFilters \? setPendingInStock\(e\.target\.checked \? "true" : ""\) : updateParam\("inStock", e\.target\.checked \? "true" : ""\)\s*\}/g,
  `checked={pendingInStock === "true"}
                    onChange={(e) => setPendingInStock(e.target.checked ? "true" : "")}`
);

// 9. Update the bottom buttons to be visible on desktop, and use new function names
code = code.replace(
  /className="flex gap-3 pt-4 mt-6 border-t border-\[rgba\(255,255,255,0\.08\)\] md:hidden"/,
  `className="flex gap-3 pt-4 mt-6 border-t border-[rgba(255,255,255,0.08)]"`
);
code = code.replace(/onClick=\{clearMobileFilters\}/g, "onClick={clearFilters}");
code = code.replace(/onClick=\{applyMobileFilters\}/g, "onClick={applyFilters}");

fs.writeFileSync(file, code);
console.log("Filter logic unified");

