
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

const oldAsideStart = `<aside
            className={\`w-64 shrink-0 space-y-6 \${
              showFilters ? "block" : "hidden md:block"
            }\`}
          >`;

const newAsideStart = `{/* Mobile Overlay */}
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
                <button onClick={() => setShowFilters(false)} className="text-[#BFBFBF] hover:text-white p-2">
                  <X className="w-5 h-5" />
                </button>
              </div>`;

code = code.replace(oldAsideStart, newAsideStart);

const oldAsideEnd = `</aside>`;
const newAsideEnd = `  </div>
          </aside>`;

// Ensure we only replace the FIRST matching closing tag that corresponds to the sidebar
// Wait, we can just replace the specific one.
const splitParts = code.split(oldAsideEnd);
if (splitParts.length > 1) {
  // Assuming the first </aside> is the one we want
  code = splitParts[0] + newAsideEnd + splitParts.slice(1).join(oldAsideEnd);
}

fs.writeFileSync(file, code);

