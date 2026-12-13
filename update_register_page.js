
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(auth)/register/page.tsx", "utf8");

code = code.replace(
  "const res = await fetch(\"/api/register\", {",
  "const res = await fetch(\"/api/auth/register\", {"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(auth)/register/page.tsx", code);

