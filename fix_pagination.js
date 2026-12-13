
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/totalPricePages/g, "totalPages");
code = code.replace(/totalPrice: number;/g, "total: number;");
code = code.replace(/pagination.totalPrice products found/g, "pagination.total products found");

fs.writeFileSync(file, code);

