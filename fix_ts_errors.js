
const fs = require("fs");

// Fix 1: Remove remaining ChevronUp reference from OrderSummary
let file1 = "c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx";
let code1 = fs.readFileSync(file1, "utf8");
code1 = code1.replace("ChevronDown, ChevronUp,", "ChevronDown,");
code1 = code1.replace("ChevronUp, ChevronDown,", "ChevronDown,");
code1 = code1.replace(", ChevronUp", "");
fs.writeFileSync(file1, code1);

// Fix 2: Products page - pending states used before declaration
// The pending states are initialized with category/minprice etc which are declared AFTER
// We need to initialize them with empty strings and sync via useEffect
let file2 = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code2 = fs.readFileSync(file2, "utf8");

// Replace initializations that reference undeclared vars
code2 = code2.replace(
  `const [pendingCategory, setPendingCategory] = useState(category);
  const [pendingMinprice, setPendingMinprice] = useState(minprice);
  const [pendingMaxprice, setPendingMaxprice] = useState(maxprice);
  const [pendingInStock, setPendingInStock] = useState(inStock);`,
  `const [pendingCategory, setPendingCategory] = useState("");
  const [pendingMinprice, setPendingMinprice] = useState("");
  const [pendingMaxprice, setPendingMaxprice] = useState("");
  const [pendingInStock, setPendingInStock] = useState("");`
);

// Fix 3: Pagination interface still has totalPrice instead of total
code2 = code2.replace(
  `interface Pagination {
  totalPrice: number;
  page: number;`,
  `interface Pagination {
  total: number;
  page: number;`
);

// Fix 4: References to pagination.totalPrice in the component
code2 = code2.replace(/pagination\.totalPrice\b/g, "pagination.total");

fs.writeFileSync(file2, code2);

console.log("Fixed!");

