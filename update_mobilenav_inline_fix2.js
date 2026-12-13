
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", "utf8");

code = code.replace("onClick={toggleMobileMenu}\\n        style={{ top: 64 }}\\n      />", "onClick={toggleMobileMenu}\n        style={{ top: 64 }}\n      />");

code = code.replace("isMobileMenuOpen ? \"translate-x-0\" : \"-translate-x-full\"\\n        }\"}\\n        style={{ top: 64 }}", "isMobileMenuOpen ? \"translate-x-0\" : \"-translate-x-full\"\n        }\"}\n        style={{ top: 64 }}");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", code);

