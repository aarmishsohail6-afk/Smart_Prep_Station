
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

const start = code.indexOf("{/* Mobile Sticky Add to Cart */}");
const end = code.indexOf("</>", start);

if (start !== -1 && end !== -1) {
  const newCart = `{/* Mobile Sticky Add to Cart */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#050226]/95 backdrop-blur border-t border-[rgba(255,255,255,0.08)] md:hidden z-50">
          <div className="flex items-center gap-3 max-w-lg mx-auto">
            <div>
              <p className="text-white font-bold">{formatPrice(currentPrice)}</p>
              {product.salePrice && (
                <p className="text-[#BFBFBF] text-xs line-through">{formatPrice(product.regularPrice)}</p>
              )}
            </div>
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
              className="flex-1 flex items-center justify-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] disabled:bg-[#1A117A]/50 disabled:text-[#BFBFBF] text-[#0C064D] font-bold py-3 rounded-xl transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              {addedToCart
                ? "Added!"
                : hasVariantGroups && !allGroupsSelected
                ? "Select Options"
                : isOutOfStock
                ? "Out of Stock"
                : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    `;
  
  code = code.substring(0, start) + newCart + code.substring(end);
  fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);
}

