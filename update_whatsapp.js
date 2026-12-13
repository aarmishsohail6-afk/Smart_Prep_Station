
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shared/WhatsAppButton.tsx", "utf8");

code = code.replace(
  "export default function WhatsAppButton() {",
  `import { usePathname } from "next/navigation";\nexport default function WhatsAppButton() {\n  const pathname = usePathname();\n  const isProductPage = pathname?.startsWith("/products/");`
);

code = code.replace(
  "className=\"group fixed bottom-5 right-5 z-[9999] flex items-center justify-center\"",
  "className={`group fixed bottom-5 right-5 z-[9999] items-center justify-center ${isProductPage ? \"hidden md:flex\" : \"flex\"}`}"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shared/WhatsAppButton.tsx", code);

