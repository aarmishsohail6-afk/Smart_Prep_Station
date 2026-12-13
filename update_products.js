const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx', 'utf8');

// Update Title
const titleRegex = /<h1 className="text-2xl font-bold text-white">All Products<\/h1>/;
const newTitleLogic = `
  {(() => {
    const isFeatured = searchParams.get("isFeatured");
    const isBundleDeal = searchParams.get("isBundleDeal");
    const search = searchParams.get("search");
    const cat = searchParams.get("category");
    
    let title = "All Products";
    if (search) title = "Search: " + search;
    else if (isFeatured) title = "Featured Products";
    else if (isBundleDeal) title = "Bundle Deals";
    else if (cat) title = categories.find(c => c.slug === cat)?.name || "Category";
    
    return <h1 className="text-xl md:text-2xl font-bold text-white">{title}</h1>;
  })()}
`;
code = code.replace(titleRegex, newTitleLogic);

// Replace Aside Sidebar
code = code.replace(
  /<aside[\s\S]*?className=\{`w-64 shrink-0 space-y-6 \$\{[\s\S]*?showFilters \? "block" : "hidden md:block"[\s\S]*?\}`\}[\s\S]*?>/,
  `{/* Mobile Overlay */}
            {showFilters && (
              <div 
                className="fixed inset-0 bg-black/60 z-40 md:hidden" 
                onClick={() => setShowFilters(false)}
              />
            )}
            
            <aside
              className={\`fixed inset-y-0 right-0 z-50 bg-[#1A117A] md:bg-transparent w-72 md:w-64 shrink-0 overflow-y-auto md:overflow-visible transition-transform duration-300 md:static flex flex-col \${
                showFilters ? "translate-x-0 shadow-2xl" : "translate-x-full md:translate-x-0"
              }\`}
            >
              <div className="flex-1 p-6 md:p-0 space-y-6 pb-24 md:pb-0">
                <div className="flex items-center justify-between md:hidden">
                  <h2 className="text-white font-bold text-lg">Filters</h2>
                  <button onClick={() => setShowFilters(false)} className="text-gray-400 hover:text-white p-2">
                    <X className="w-5 h-5" />
                  </button>
                </div>`
);

// Add mobile apply buttons at bottom of aside
code = code.replace(
  /<\/aside>/,
  `
                <div className="md:hidden sticky bottom-0 left-0 right-0 p-4 bg-[#1A117A] border-t border-[rgba(255,255,255,0.08)] mt-auto flex flex-col gap-3">
                  <button
                    onClick={() => setShowFilters(false)}
                    className="w-full bg-[#F7FF00] text-[#0C064D] font-bold py-3 rounded-xl"
                  >
                    Apply Filters
                  </button>
                  {hasFilters && (
                    <button
                      onClick={() => {
                        clearFilters();
                        setShowFilters(false);
                      }}
                      className="w-full bg-zinc-800 text-white py-3 rounded-xl"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>
            </aside>`
);

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx', code);
