const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/app/(shop)/search/page.tsx', 'utf8');

// The aside starts at <aside className={`w-64 shrink-0 space-y-6 ${showFilters ? "block" : "hidden md:block"}`}>
code = code.replace(
  /<aside className=\{`w-64 shrink-0 space-y-6 \$\{showFilters \? "block" : "hidden md:block"\}`\}>/g,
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

// Search page might not have a clearFilters method or hasFilters variable like products page.
// Let's see what methods it has. It probably has updateParam.
// I will just add the Apply Filters button at the bottom of the aside.
code = code.replace(
  /<\/aside>/g,
  `
                <div className="md:hidden sticky bottom-0 left-0 right-0 p-4 bg-[#1A117A] mt-auto flex flex-col gap-3">
                  <button
                    onClick={() => setShowFilters(false)}
                    className="w-full bg-[#F7FF00] text-[#0C064D] font-bold py-3 rounded-xl"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </aside>`
);

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/app/(shop)/search/page.tsx', code);
