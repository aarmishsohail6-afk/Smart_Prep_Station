
const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx', 'utf8');

code = code.replace(/\\\\n/g, '\n');

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx', code);

