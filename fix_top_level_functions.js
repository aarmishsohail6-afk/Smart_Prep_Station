
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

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

// Remove from top
code = code.replace(newFunctions, "");

// Insert into ProductsContent
const returnStr = "  const hasFilters = category || minprice || maxprice || inStock || search;\n\n  return (";
code = code.replace(returnStr, newFunctions + "\n" + returnStr);

fs.writeFileSync(file, code);
console.log("Functions moved inside component");

