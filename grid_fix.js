const fs = require('fs');

const files = [
  'c:/Users/sohail/Desktop/trendify/components/shop/BundleDealsSection.tsx',
  'c:/Users/sohail/Desktop/trendify/components/shop/TrendingSection.tsx',
  'c:/Users/sohail/Desktop/trendify/components/shop/BestSellersSection.tsx',
  'c:/Users/sohail/Desktop/trendify/components/shop/NewArrivalsSection.tsx'
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let code = fs.readFileSync(file, 'utf8');
    
    code = code.replace(/<>\s*\{\/\* Mobile: horizontal scroll \*\/\}.*?\{\/\* Desktop: grid \*\/\}.*?<\/div>\s*<\/>/gs, () => {
      return `<div className="flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 pb-4 -mx-5 px-5 sm:mx-0 sm:px-0 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 hide-scrollbar">
                {products.map((product) => (
                  <div key={product.id} className="min-w-[85vw] sm:min-w-0 snap-center">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>`;
    });
    
    fs.writeFileSync(file, code);
  }
});
