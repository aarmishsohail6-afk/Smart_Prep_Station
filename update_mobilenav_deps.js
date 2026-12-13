
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", "utf8");

code = code.replace(
  "return () => window.removeEventListener(\"scroll\", handleScroll);\n  }, []);",
  "return () => window.removeEventListener(\"scroll\", handleScroll);\n  }, [isMobileMenuOpen]);"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", code);

