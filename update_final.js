
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

// 1. Remove discount from media
code = code.replace(
  /\{discount > 0 && \(\s*<div className="absolute top-4 left-4 bg-\[#F7FF00\] text-\[#0C064D\] text-sm font-bold px-3 py-1 rounded-full z-20 pointer-events-none">\s*-\{discount\}%\s*<\/div>\s*\)\}/,
  ""
);

// 2. Rewrite Product Info
const oldProductInfoRegex = /\{\/\*\s*Product Info\s*\*\/\}([\s\S]*?)\{\/\*\s*Ratings\s*\*\/\}([\s\S]*?)<\/span>\s*<\/div>\s*\)\}/;
// Wait, regex matching might fail if there are newlines. I will use split or index.

const productInfoStart = code.indexOf("{/* Product Info */}");
const variantGroupsStart = code.indexOf("{product.variantGroups.map((group, groupIdx) => {");

if (productInfoStart !== -1 && variantGroupsStart !== -1) {
  const newProductInfo = `{/* Product Info */}
            <div className="lg:col-span-7 space-y-4 md:space-y-6">
              {/* Top Row: Title + Action Icons */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {product.brandName && (
                    <p className="text-[#F7FF00] text-sm font-medium uppercase tracking-wider mb-2">{product.brandName}</p>
                  )}
                  <h1 className="text-2xl md:text-3xl font-bold text-white leading-snug">{product.name}</h1>
                </div>
                <div className="flex gap-4 text-[#BFBFBF] pt-1 shrink-0">
                  <button onClick={handleWishlist} className={\`transition-colors \${inWishlist ? "text-red-500" : "hover:text-white"}\`}>
                    <Heart className={\`w-6 h-6 \${inWishlist ? "fill-current" : ""}\`} />
                  </button>
                  <button onClick={handleShare} className="transition-colors hover:text-white">
                    <Share2 className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Ratings */}
              {product._count.reviews > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={\`w-4 h-4 \${star <= Math.round(product.avgRating) ? "text-[#F7FF00] fill-current" : "text-gray-600"}\`}
                      />
                    ))}
                  </div>
                  <span className="text-[#BFBFBF] text-sm">{product.avgRating} ({product._count.reviews} reviews)</span>
                </div>
              )}

              {/* Prices */}
              <div className="flex items-end gap-3 flex-wrap">
                <span className="text-4xl font-bold text-white">{formatPrice(currentPrice)}</span>
                {product.salePrice && (
                  <>
                    <span className="text-xl text-[#BFBFBF] line-through mb-1">{formatPrice(product.regularPrice)}</span>
                    {discount > 0 && (
                      <span className="bg-[#232161] text-[#F7FF00] text-sm font-bold px-2 py-1 rounded mb-1">-{discount}%</span>
                    )}
                  </>
                )}
              </div>

              `;
  
  code = code.substring(0, productInfoStart) + newProductInfo + code.substring(variantGroupsStart);
}

// 3. Rewrite Mobile Sticky Cart
const mobileStickyStart = code.indexOf("{/* Mobile Sticky Add to Cart */}");
const mobileStickyEnd = code.indexOf("</>", mobileStickyStart);

if (mobileStickyStart !== -1 && mobileStickyEnd !== -1) {
  const newStickyCart = `{/* Mobile Sticky Add to Cart */}
        <div className="fixed bottom-0 left-0 right-0 bg-white md:hidden z-50 flex h-[60px] shadow-[0_-4px_10px_rgba(0,0,0,0.1)]">
          <a
            href="https://api.whatsapp.com/send/?phone=923343520477&text=Hi%21+I+have+a+question+about+a+product%2Fitem+in+your+store.+Can+you+help+me%3F&type=phone_number&app_absent=0"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center w-[72px] shrink-0 bg-white text-gray-600 transition-colors border-r border-gray-200"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2 mb-0.5" xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
              <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
              <path d="M9.5 14a3.5 3.5 0 0 0 5 0" />
            </svg>
            <span className="text-[10px] font-medium leading-none">Chat</span>
          </a>
          
          <button
            onClick={() => {
              if (isOutOfStock) return;
              handleAddToCart();
              window.location.href = "/checkout";
            }}
            disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
            className="flex-1 flex items-center justify-center bg-[#29B6F6] text-white font-bold text-sm"
          >
            Buy Now
          </button>
          
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || (hasVariantGroups && !allGroupsSelected)}
            className="flex-1 flex items-center justify-center bg-[#FF9800] text-white font-bold text-sm"
          >
            Add to Cart
          </button>
        </div>
      </div>
    `;
  
  code = code.substring(0, mobileStickyStart) + newStickyCart + code.substring(mobileStickyEnd);
}

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

