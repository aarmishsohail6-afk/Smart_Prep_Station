
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/import Link from "next\/link";/, `import Link from "next/link";\nimport { usePathname } from "next/navigation";`);

code = code.replace(/const \[navTop, setNavTop\] = useState\(100\);/, `const [navTop, setNavTop] = useState(100);\n  const pathname = usePathname();`);

// A helper for links
code = code.replace(/className="flex items-center gap-3 px-3 py-2.5 text-\[\#BFBFBF\] hover:text-white hover:font-bold rounded-xl transition-all text-sm"/g,
\`className={\\\`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm \${pathname === href ? "text-white font-bold" : "text-[#BFBFBF] hover:text-white hover:font-bold"}\\\`}\`);

code = code.replace(/className="flex items-center px-3 py-2.5 text-\[\#BFBFBF\] hover:text-white hover:font-bold rounded-xl transition-all text-sm"/g,
\`className={\\\`flex items-center px-3 py-2.5 rounded-xl transition-all text-sm \${pathname === href ? "text-white font-bold" : "text-[#BFBFBF] hover:text-white hover:font-bold"}\\\`}\`);

fs.writeFileSync(file, code);

