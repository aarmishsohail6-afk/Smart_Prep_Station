const fs = require('fs');

let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/FeaturedSection.tsx', 'utf8');

const oldGrid = '<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">';
const newGrid = '<div className="flex sm:grid overflow-x-auto snap-x snap-mandatory sm:overflow-visible gap-4 pb-4 -mx-5 px-5 sm:mx-0 sm:px-0 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 hide-scrollbar">';

code = code.replaceAll(oldGrid, newGrid);

// Wrap ProductCardSkeleton
code = code.replace(
  /<ProductCardSkeleton key=\{i\} \/>/g,
  '<div key={i} className="min-w-[85vw] sm:min-w-0 snap-center"><ProductCardSkeleton /></div>'
);

// Wrap ProductCard
code = code.replace(
  /<ProductCard key=\{product.id\} product=\{product\} \/>/g,
  '<div key={product.id} className="min-w-[85vw] sm:min-w-0 snap-center"><ProductCard product={product} /></div>'
);

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/shop/FeaturedSection.tsx', code);
