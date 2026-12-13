
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/className={\`fixed inset-0 z-50/g, `className={\`fixed inset-0 z-[100]`);
code = code.replace(/shadow-lg z-50 \${/g, `shadow-lg z-[110] \${`);

fs.writeFileSync(file, code);

