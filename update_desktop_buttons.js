
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

const startStr = `<div className="flex gap-3">`;
const endStr = `              </div>
  
              </div>
            </div>`;

let startIdx = code.indexOf(startStr);
// Ensure we find the right one (the one after quantity selection, before description tabs)
while (startIdx !== -1) {
  const nextEndIdx = code.indexOf(`</button>`, startIdx);
  const nextNextEndIdx = code.indexOf(`</button>`, nextEndIdx + 1);
  const nextNextNextEndIdx = code.indexOf(`</button>`, nextNextEndIdx + 1);
  const endIdx = code.indexOf(`</div>`, nextNextNextEndIdx);
  
  if (endIdx !== -1) {
    const block = code.substring(startIdx, endIdx + 6);
    if (block.includes("handleAddToCart") && block.includes("handleWishlist") && block.includes("handleShare")) {
      const newBlock = `<div className="flex flex-col gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
                  className="w-full flex items-center justify-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:bg-[#1A117A]/50 disabled:text-[#BFBFBF] text-[#0C064D] font-bold py-4 rounded-xl transition-colors text-lg"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {addedToCart
                    ? "Added to Cart! ??"
                    : hasVariantGroups && !allGroupsSelected
                    ? "Select Options"
                    : isOutOfStock
                    ? "Out of Stock"
                    : "Add to Cart"}
                </button>
                <button
                  onClick={() => {
                    if (isOutOfStock || (hasVariantGroups && !allGroupsSelected)) return;
                    handleAddToCart();
                    window.location.href = "/checkout";
                  }}
                  disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
                  className="w-full flex items-center justify-center bg-transparent border-2 border-[#F7FF00] hover:bg-[#F7FF00]/10 disabled:border-[#1A117A]/50 disabled:text-[#BFBFBF] text-[#F7FF00] font-bold py-3.5 rounded-xl transition-colors text-lg"
                >
                  {hasVariantGroups && !allGroupsSelected
                    ? "Select Options"
                    : isOutOfStock
                    ? "Out of Stock"
                    : "Buy Now"}
                </button>
              </div>`;
      code = code.substring(0, startIdx) + newBlock + code.substring(endIdx + 6);
      fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);
      console.log("Desktop buttons updated successfully!");
      break;
    }
  }
  startIdx = code.indexOf(startStr, startIdx + 1);
}


