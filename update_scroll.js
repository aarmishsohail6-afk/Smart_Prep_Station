
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shared/ScrollToTop.tsx", "utf8");

code = code.replace(
  "import { ArrowUp } from \"lucide-react\";",
  "import { ArrowUp } from \"lucide-react\";\nimport { usePathname } from \"next/navigation\";"
);

code = code.replace(
  "const [visible, setVisible] = useState(false);",
  "const [visible, setVisible] = useState(false);\n  const pathname = usePathname();\n  const isProductPage = pathname?.startsWith(\"/products/\");"
);

code = code.replace(
  "className=\"fixed bottom-[110px] right-5 z-[9998] w-12 h-12 rounded-full bg-[#1A117A] hover:bg-[#F7FF00] border border-[#3A2FA0] hover:border-[#F7FF00] text-[#BFBFBF] hover:text-[#0C064D] flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 hover:shadow-sps-glow\"",
  "className={`fixed bottom-[110px] right-5 z-[9998] w-12 h-12 rounded-full bg-[#1A117A] hover:bg-[#F7FF00] border border-[#3A2FA0] hover:border-[#F7FF00] text-[#BFBFBF] hover:text-[#0C064D] items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 hover:shadow-sps-glow ${isProductPage ? \"hidden md:flex\" : \"flex\"}`}"
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shared/ScrollToTop.tsx", code);

