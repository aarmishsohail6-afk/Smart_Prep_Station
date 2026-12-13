const fs = require('fs');

// NEWSLETTER FIX
let newsCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/NewsletterSection.tsx', 'utf8');
newsCode = newsCode.replace(
  /<form onSubmit=\{handleSubmit\} className="flex flex-col sm:flex-row gap-3">/,
  '<form onSubmit={handleSubmit} className="flex flex-col gap-3">'
);
newsCode = newsCode.replace(
  /<button\s+type="submit"\s+disabled=\{isLoading\}\s+className="bg-\[#F7FF00\] hover:bg-\[#e6ed00\] text-\[#0C064D\] px-8 py-4 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center min-w-\[140px\]"\s*>/,
  '<button\n                type="submit"\n                disabled={isLoading}\n                className="w-full bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D] px-8 py-3.5 sm:py-4 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center min-w-[140px]"\n              >'
);
fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/shop/NewsletterSection.tsx', newsCode);

// FOOTER FIX
let footerCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx', 'utf8');
footerCode = footerCode.replace(
  /<div className="grid grid-cols-1 md:grid-cols-4 gap-12">/,
  '<div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">'
);
// Make the first column span 2 on mobile since it contains logo/description which might be wide
footerCode = footerCode.replace(
  /<div className="space-y-6">/,
  '<div className="col-span-2 md:col-span-1 space-y-6">'
);
// Fourth column (contact) span 2 on mobile too
footerCode = footerCode.replace(
  /<div>\s*<h4 className="text-white font-bold mb-6">Contact Us<\/h4>/,
  '<div className="col-span-2 md:col-span-1">\n            <h4 className="text-white font-bold mb-6">Contact Us</h4>'
);

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx', footerCode);
