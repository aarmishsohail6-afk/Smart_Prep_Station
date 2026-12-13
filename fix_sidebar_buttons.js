
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/products/page.tsx";
let code = fs.readFileSync(file, "utf8");

// Try replacing the specific end of the sidebar
code = code.replace(
  `              </div>
              </div>
            </aside>`,
  `              </div>
              
              {/* Mobile Apply/Clear Buttons */}
              <div className="flex gap-3 pt-4 mt-6 border-t border-[rgba(255,255,255,0.08)] md:hidden">
                <button
                  onClick={clearMobileFilters}
                  className="flex-1 py-2.5 rounded-xl border border-[rgba(255,255,255,0.12)] text-[#BFBFBF] text-sm font-medium hover:border-white hover:text-white transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={applyMobileFilters}
                  className="flex-1 py-2.5 rounded-xl bg-[#F7FF00] text-[#0C064D] font-bold text-sm hover:bg-[#e6ed00] transition-colors"
                >
                  Apply Filters
                </button>
              </div>
              
              </div>
            </aside>`
);

fs.writeFileSync(file, code);
console.log("Sidebar buttons added");

