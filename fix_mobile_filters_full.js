
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

// Add pending state
if (!code.includes("pendingCategory")) {
  code = code.replace(
    "const [showFilters, setShowFilters] = useState(false);",
    `const [showFilters, setShowFilters] = useState(false);
  const [pendingCategory, setPendingCategory] = useState("");
  const [pendingMinprice, setPendingMinprice] = useState("");
  const [pendingMaxprice, setPendingMaxprice] = useState("");
  const [pendingInStock, setPendingInStock] = useState("");`
  );
}

// Add sync effect
if (!code.includes("Sync pending filters")) {
  const syncEffect = `
  // Sync pending filters with URL when drawer opens
  useEffect(() => {
    if (showFilters) {
      setPendingCategory(category);
      setPendingMinprice(minprice);
      setPendingMaxprice(maxprice);
      setPendingInStock(inStock);
    }
  }, [showFilters, category, minprice, maxprice, inStock]);
`;
  code = code.replace(
    `  const hasFilters = category || minprice || maxprice || inStock || search;`,
    syncEffect + `  const hasFilters = category || minprice || maxprice || inStock || search;`
  );
}

// Add apply/clear functions
if (!code.includes("function applyMobileFilters")) {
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
}

// Update Category All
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

// Update Category Map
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

// Update MinPrice
code = code.replace(
  `value={minprice}
                    onChange={(e) => updateParam("minprice", e.target.value)}
                    placeholder="Min"`,
  `value={showFilters ? pendingMinprice : minprice}
                    onChange={(e) => showFilters ? setPendingMinprice(e.target.value) : updateParam("minprice", e.target.value)}
                    placeholder="Min"`
);

// Update MaxPrice
code = code.replace(
  `value={maxprice}
                    onChange={(e) => updateParam("maxprice", e.target.value)}
                    placeholder="Max"`,
  `value={showFilters ? pendingMaxprice : maxprice}
                    onChange={(e) => showFilters ? setPendingMaxprice(e.target.value) : updateParam("maxprice", e.target.value)}
                    placeholder="Max"`
);

// Update InStock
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

fs.writeFileSync(file, code);
console.log("Full mobile filters fixed");

