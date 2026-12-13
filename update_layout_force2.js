
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

const startStr = `<div className="flex flex-col gap-3">`;
const startIdx = code.indexOf(startStr);
if (startIdx !== -1) {
  let btn2Start = code.indexOf(`<button`, startIdx + 1);
  let btn2End = code.indexOf(`</button>`, btn2Start);
  let btn3Start = code.indexOf(`<button`, btn2End);
  let btn3End = code.indexOf(`</button>`, btn3Start);
  let divEnd = code.indexOf(`</div>`, btn3End);
  
  if (btn3End !== -1 && divEnd !== -1) {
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
                      : "Add to Cart — Fast Checkout"}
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
    
    code = code.substring(0, startIdx) + newBlock + code.substring(divEnd + 6);
    fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);
    console.log("Replaced!");
  }
}

