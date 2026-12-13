
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/className="flex items-center gap-3 px-3 py-2.5 text-\\[#BFBFBF\\] hover:text-white hover:font-bold rounded-xl transition-all text-sm"/g,
`className={\`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm \${pathname === href ? "text-white font-bold" : "text-[#BFBFBF] hover:text-white hover:font-bold"}\`}`);

code = code.replace(/className="flex items-center px-3 py-2.5 text-\\[#BFBFBF\\] hover:text-white hover:font-bold rounded-xl transition-all text-sm"/g,
`className={\`flex items-center px-3 py-2.5 rounded-xl transition-all text-sm \${pathname === href ? "text-white font-bold" : "text-[#BFBFBF] hover:text-white hover:font-bold"}\`}`);

// Need to do this for the manual links too (About Us, Help)
code = code.replace(/<Link href="(\/[a-z-]+)" onClick=\{toggleMobileMenu\} className="flex items-center px-3 py-2.5 text-\\[#BFBFBF\\] hover:text-white hover:font-bold rounded-xl transition-all text-sm">/g, 
`<Link href="$1" onClick={toggleMobileMenu} className={\`flex items-center px-3 py-2.5 rounded-xl transition-all text-sm \${pathname === "$1" ? "text-white font-bold" : "text-[#BFBFBF] hover:text-white hover:font-bold"}\`}>`);

fs.writeFileSync(file, code);

