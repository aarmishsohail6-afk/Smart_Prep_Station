
const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx', 'utf8');

code = code.replace(/onClick=\{toggleMobileMenu\}\n\s*\/>/g, 'onClick={toggleMobileMenu}\\n        style={{ top: 64 }}\\n      />');

code = code.replace(/isMobileMenuOpen \? \x22translate-x-0\x22 : \x22-translate-x-full\x22\n\s*\}\x22\}/g, 'isMobileMenuOpen ? \x22translate-x-0\x22 : \x22-translate-x-full\x22\\n        }\x22}\\n        style={{ top: 64 }}');

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx', code);

