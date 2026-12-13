const fs = require('fs');

let headerCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/layout/Header.tsx', 'utf8');

headerCode = headerCode.replace(
  /\{\/\* Wishlist \*\/\}\s*<Link\s*href="\/account\/wishlist"\s*className="relative w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-\[#e2dfff\]\s*hover:text-white transition-colors"/,
  '{/* Wishlist */}\n            <Link\n              href="/account/wishlist"\n              className="hidden sm:flex relative w-8 h-8 sm:w-9 sm:h-9 items-center justify-center text-[#e2dfff] hover:text-white transition-colors"'
);

headerCode = headerCode.replace(
  /\{\/\* User Menu \*\/\}\s*\{mounted && session\?.user \? \(\s*<div className="relative">/,
  '{/* User Menu */}\n            {mounted && session?.user ? (\n              <div className="relative hidden sm:block">'
);

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/layout/Header.tsx', headerCode);
