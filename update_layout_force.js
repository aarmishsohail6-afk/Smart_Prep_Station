
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

// Add white line
const pricesEndStr = `                  )}
                </div>`;
const variantMapStr = `{product.variantGroups.map((group, groupIdx) => {`;
const idx = code.indexOf(variantMapStr);

if (idx !== -1) {
  if (!code.substring(idx - 100, idx).includes("<hr")) {
    code = code.substring(0, idx) + `\n                <hr className="border-[rgba(255,255,255,0.12)] my-6" />\n\n                ` + code.substring(idx);
  }
}

// Replace the buttons block (we will find "flex flex-col gap-3" and the "</div>" after "Buy Now")
const startStr = `<div className="flex flex-col gap-3">`;
const startIdx = code.indexOf(startStr);
if (startIdx !== -1) {
  // find the end of Buy Now button
  const buyNowStr = `"Buy Now"}`;
  const buyNowIdx = code.indexOf(buyNowStr, startIdx);
  if (buyNowIdx !== -1) {
    const endStr = `</button>\n                </div>`;
    const endIdx = code.indexOf(endStr, buyNowIdx);
    if (endIdx !== -1) {
      const newBlock = `<div className="flex flex-col gap-3 mt-8">
                  <button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
                    className="w-full flex items-center justify-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:bg-[#1A117A]/50 disabled:text-[#BFBFBF] text-[#0C064D] font-bold py-4 rounded-xl transition-colors text-lg"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {addedToCart
                      ? "Added to Cart! ??"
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
                    {isOutOfStock
                      ? "Out of Stock"
                      : "Buy Now"}
                  </button>
                </div>`;
      
      code = code.substring(0, startIdx) + newBlock + code.substring(endIdx + endStr.length);
      console.log("Desktop buttons updated successfully!");
    }
  }
}

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

