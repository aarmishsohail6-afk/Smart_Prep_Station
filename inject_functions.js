
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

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

const returnIdx = code.indexOf("  return (");
if (returnIdx !== -1) {
  code = code.substring(0, returnIdx) + filterFunctions + code.substring(returnIdx);
  fs.writeFileSync(file, code);
  console.log("Functions injected!");
} else {
  console.log("Could not find return statement");
}

