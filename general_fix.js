const fs = require('fs');

const filesToUpdate = [
  'c:/Users/sohail/Desktop/trendify/components/shop/BundleDealsSection.tsx',
  'c:/Users/sohail/Desktop/trendify/components/shop/TrendingSection.tsx',
  'c:/Users/sohail/Desktop/trendify/components/shop/BestSellersSection.tsx',
  'c:/Users/sohail/Desktop/trendify/components/shop/NewArrivalsSection.tsx'
];

const newGridStr = 'flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 pb-4 -mx-5 px-5 sm:mx-0 sm:px-0 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 hide-scrollbar';

filesToUpdate.forEach(file => {
  if (fs.existsSync(file)) {
    let code = fs.readFileSync(file, 'utf8');
    
    // Replace standard grid classes
    code = code.replace(/grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4/g, newGridStr);
    code = code.replace(/grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4/g, newGridStr);
    code = code.replace(/hidden md:grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4/g, 'hidden md:grid gap-4 md:grid-cols-3 lg:grid-cols-4');
    code = code.replace(/hidden md:grid grid-cols-3 lg:grid-cols-4 gap-4/g, 'hidden md:grid gap-4 md:grid-cols-3 lg:grid-cols-4');

    // Wrap skeletons and cards
    code = code.replace(
      /<ProductCardSkeleton key=\{i\} \/>/g,
      '<div key={i} className="min-w-[85vw] sm:min-w-0 snap-center"><ProductCardSkeleton /></div>'
    );
    code = code.replace(
      /<ProductCard key=\{product.id\} product=\{product\} \/>/g,
      '<div key={product.id} className="min-w-[85vw] sm:min-w-0 snap-center"><ProductCard product={product} /></div>'
    );

    fs.writeFileSync(file, code);
  }
});

// WHY US SECTION
let whyCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/WhyUsSection.tsx', 'utf8');
whyCode = whyCode.replace(/text-sm sm:text-lg/g, 'text-base sm:text-lg');
whyCode = whyCode.replace(/text-\[10px\] sm:text-sm/g, 'text-xs sm:text-sm');
fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/shop/WhyUsSection.tsx', whyCode);

// FOOTER SECTION
let footerCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx', 'utf8');
// Previously: <div className="col-span-2 md:col-span-1 space-y-6"> for first col.
// Let's make SHOP and SUPPORT 1 column on mobile.
footerCode = footerCode.replace(/<div>\s*<h4 className="text-white font-bold mb-6">Shop<\/h4>/g, '<div className="col-span-1">\n            <h4 className="text-white font-bold mb-6">Shop</h4>');
footerCode = footerCode.replace(/<div>\s*<h4 className="text-white font-bold mb-6">Support<\/h4>/g, '<div className="col-span-1">\n            <h4 className="text-white font-bold mb-6">Support</h4>');
// We also need to fix contact us to span 2 cols on mobile so it doesn't get squished if shop/support are 1 col.
// But we already did that! Let's verify.
fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx', footerCode);
