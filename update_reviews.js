
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(admin)/admin/reviews/page.tsx", "utf8");

code = code.replace(/<div className="flex gap-2">/g, "<div className=\"flex flex-wrap gap-2\">");
code = code.replace(/<div className="flex gap-2 mb-3">/g, "<div className=\"flex flex-wrap gap-2 mb-3\">");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(admin)/admin/reviews/page.tsx", code);

