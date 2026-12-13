
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

const startStr = "{product.variantGroups.map((group, groupIdx) => {";
const endStr = "{!isOutOfStock && (";

const oldVariantStart = code.indexOf(startStr);
const oldVariantEnd = code.indexOf(endStr, oldVariantStart);

if (oldVariantStart !== -1 && oldVariantEnd !== -1) {
  const replacement = `{product.variantGroups.map((group, groupIdx) => {
                const previouslySelectedOptionIds = product.variantGroups
                  .slice(0, groupIdx)
                  .map((g) => selectedOptions[g.id])
                  .filter(Boolean);
  
                const availableOptionIds = new Set<string>();
                for (const variant of product.variants) {
                  const variantOptionIds = variant.options.map((o) => o.id);
                  const matchesPrevious = previouslySelectedOptionIds.every((prevId) =>
                    variantOptionIds.includes(prevId)
                  );
                  if (matchesPrevious) {
                    for (const opt of variant.options) {
                      if (group.options.some((go) => go.id === opt.id)) {
                        availableOptionIds.add(opt.id);
                      }
                    }
                  }
                }
  
                return (
                  <div key={group.id} className="space-y-3">
                    <label className="block text-white font-medium text-sm">
                      {group.name}: <span className="text-[#F7FF00] font-normal ml-1">
                        {selectedOptions[group.id] ? group.options.find(o => o.id === selectedOptions[group.id])?.value : "Select one"}
                      </span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {group.options.map((option) => {
                        const isAvailable = product.variants.length === 0 || availableOptionIds.has(option.id);
                        const isSelected = selectedOptions[group.id] === option.id;
                        return (
                          <button
                            key={option.id}
                            disabled={!isAvailable}
                            onClick={() => {
                              setSelectedOptions((prev) => {
                                const updated = { ...prev, [group.id]: option.id };
                                product.variantGroups.slice(groupIdx + 1).forEach((g) => {
                                  delete updated[g.id];
                                });
                                return updated;
                              });
                            }}
                            className={\`px-4 py-2 rounded-lg text-sm font-medium border transition-colors \${
                              isSelected
                                ? "bg-[#F7FF00]/10 border-[#F7FF00] text-[#F7FF00]"
                                : isAvailable
                                ? "bg-[#1A117A] border-[rgba(255,255,255,0.12)] text-[#BFBFBF] hover:border-[#F7FF00]/50 hover:text-white"
                                : "bg-[#1A117A]/30 border-[rgba(255,255,255,0.05)] text-gray-500 line-through cursor-not-allowed"
                            }\`}
                          >
                            {option.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              
              `;

  code = code.substring(0, oldVariantStart) + replacement + code.substring(oldVariantEnd);
  fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);
  console.log("Successfully replaced variants!");
} else {
  console.log("Failed to find start or end strings:", oldVariantStart, oldVariantEnd);
}

