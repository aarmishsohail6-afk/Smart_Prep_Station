
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";
let code = fs.readFileSync(file, "utf8");

// Remove popularSearches from state and use
code = code.replace(/const \[popularSearches, setPopularSearches\] = useState[^\n]+\n/g, "");
code = code.replace(/fetch\("\/api\/search\/popular"\)[\s\S]*?\}\);/g, "");
code = code.replace(/\{!query && popularSearches\.length > 0 && \([\s\S]*?\}\)\}\s*<\/div>\s*<\/div>\s*\)\}/g, "");
code = code.replace(/\|\| popularSearches\.length > 0/g, "");
code = code.replace(/popularSearches\.length > 0/g, "false");

// Add handleRemoveRecentSearch
const addRemoveFunc = `function handleClear() {
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  }

  function handleRemoveRecentSearch(e: React.MouseEvent, q: string) {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== q);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  }`;
code = code.replace(/function handleClear\(\) \{[\s\S]*?inputRef\.current\?\.focus\(\);\s*\}/, addRemoveFunc);

const recentMapOld = `{recentSearches.map((search) => (
                  <button
                    key={search}
                    onClick={() => setQuery(search)}
                    className="w-full flex items-center gap-3 px-2 py-3 hover:bg-white/10 rounded-xl transition-colors text-left group"
                  >
                    <Clock className="w-4 h-4 text-white/40 group-hover:text-[#F7FF00]" />
                    <span className="text-white text-sm">{search}</span>
                  </button>
                ))}`;

const recentMapNew = `{recentSearches.map((search) => (
                  <div key={search} className="w-full flex items-center justify-between px-2 py-3 hover:bg-white/10 rounded-xl transition-colors group">
                    <button
                      onClick={() => setQuery(search)}
                      className="flex-1 flex items-center gap-3 text-left"
                    >
                      <Clock className="w-4 h-4 text-white/40 group-hover:text-[#F7FF00]" />
                      <span className="text-white text-sm">{search}</span>
                    </button>
                    <button
                      onClick={(e) => handleRemoveRecentSearch(e, search)}
                      className="p-1 hover:bg-white/20 rounded-full text-white/40 hover:text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}`;

code = code.replace(recentMapOld, recentMapNew);

fs.writeFileSync(file, code);

