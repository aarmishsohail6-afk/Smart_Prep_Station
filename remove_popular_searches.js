
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";
let code = fs.readFileSync(file, "utf8");

const startStr = "{!query && false && (";
const endStr = `</button>
                  ))}
                </div>
              </div>
            )}`;

// Actually, wait, it looks like:
// {!query && false && (
//  <div>...
//  </div>
// )}
// Let me use a simpler regex to remove the whole block.

code = code.replace(/\{!query && false && \([\s\S]*?\}\)\}\s*<\/div>\s*<\/div>\s*\)\}/, "");
code = code.replace(/\{!query && popularSearches\.length > 0 && \([\s\S]*?\}\)\}\s*<\/div>\s*<\/div>\s*\)\}/, "");
// If it still fails, let me just find the exact string.

const exactStart = `<p className="text-white/70 text-xs px-2 py-2 border-b border-white/10 uppercase tracking-widest font-bold mb-4">
                  Popular Searches
                </p>`;
const index = code.indexOf(exactStart);
if (index > -1) {
    const pre = code.lastIndexOf("{!query && false && (", index);
    const preAlt = code.lastIndexOf("{!query && popularSearches.length > 0 && (", index);
    const start = pre > -1 ? pre : preAlt;
    
    // Find the end of this block which ends before {query.length >= 2
    const endBlock = code.indexOf("{query.length >= 2", start);
    if (start > -1 && endBlock > -1) {
        code = code.substring(0, start) + code.substring(endBlock);
    }
}

// Remove showDropdown logic using popularSearches
code = code.replace(/const showDropdown = isSearchOpen && \(query \|\| recentSearches\.length > 0 \|\| popularSearches\.length > 0\);/g, "const showDropdown = isSearchOpen && (query || recentSearches.length > 0);");
// In case I replaced it with `false` before:
code = code.replace(/const showDropdown = isSearchOpen && \(query \|\| recentSearches\.length > 0 \|\| false\);/g, "const showDropdown = isSearchOpen && (query || recentSearches.length > 0);");

fs.writeFileSync(file, code);

