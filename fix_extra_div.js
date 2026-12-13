
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/            <\/div>\r?\n            <\/div>\r?\n          <\/aside>/, "            </div>\n          </aside>");

fs.writeFileSync(file, code);

