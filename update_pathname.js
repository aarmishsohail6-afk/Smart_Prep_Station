
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/import Link from "next\/link";/, `import Link from "next/link";\nimport { usePathname } from "next/navigation";`);
code = code.replace(/const \[navTop, setNavTop\] = useState\(100\);/, `const [navTop, setNavTop] = useState(100);\n  const pathname = usePathname();`);

fs.writeFileSync(file, code);

