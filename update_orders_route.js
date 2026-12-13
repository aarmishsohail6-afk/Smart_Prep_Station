
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/api/orders/route.ts";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/calculateOrderTotal/g, "calculateOrderTotalPrice");

fs.writeFileSync(file, code);

