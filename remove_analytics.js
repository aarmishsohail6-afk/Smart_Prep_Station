
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/admin/AdminSidebar.tsx";
let code = fs.readFileSync(file, "utf8");
code = code.replace(/\s*\{\s*href:\s*\"\/admin\/analytics\",\s*label:\s*\"Analytics\",\s*icon:\s*BarChart3\s*\},/g, "");
fs.writeFileSync(file, code);

