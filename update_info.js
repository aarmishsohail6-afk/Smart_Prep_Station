
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

const oldProductInfo = `            {/* Product Info */}
            <div className="lg:col-span-7 space-y-6">
            {product.brandName && (
              <p className="text-[#F7FF00] text-sm font-medium uppercase tracking-wider">{product.brandName}</p>
            )}

            <h1 className="text-3xl font-bold text-white leading-tight">{product.name}</h1>

            {product._count.reviews > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={\`w-4 h-4 \${star <= Math.round(product.avgRating) ? "text-yellow-400 fill-current" : "text-gray-600"}\`}
                    />
                  ))}
                </div>
                <span className="text-[#BFBFBF] text-sm">{product.avgRating} ({product._count.reviews} reviews)</span>
              </div>
            )}

            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-white">{formatPrice(currentPrice)}</span>
              {product.salePrice && (
                <span className="text-xl text-[#BFBFBF] line-through">{formatPrice(product.regularPrice)}</span>
              )}
            </div>

            {product.shortDescription && (
              <p className="text-[#BFBFBF] leading-relaxed">{product.shortDescription}</p>
            )}`;

const newProductInfo = `            {/* Product Info */}
            <div className="lg:col-span-7 space-y-4 md:space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {product.brandName && (
                    <p className="text-[#F7FF00] text-sm font-medium uppercase tracking-wider mb-2">{product.brandName}</p>
                  )}
                  {/* Prices */}
                  <div className="flex items-end gap-3 flex-wrap">
                    <span className="text-3xl font-bold text-white">{formatPrice(currentPrice)}</span>
                    {product.salePrice && (
                      <>
                        <span className="text-lg text-[#BFBFBF] line-through mb-1">{formatPrice(product.regularPrice)}</span>
                        {discount > 0 && (
                          <span className="bg-[#F7FF00]/10 text-[#F7FF00] text-xs font-bold px-2 py-1 rounded mb-1">-{discount}%</span>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Wishlist and Share */}
                <div className="flex gap-4 text-[#BFBFBF]">
                  <button onClick={handleWishlist} className={\`transition-colors \${inWishlist ? "text-red-500" : "hover:text-white"}\`}>
                    <Heart className={\`w-6 h-6 \${inWishlist ? "fill-current" : ""}\`} />
                  </button>
                  <button onClick={handleShare} className="transition-colors hover:text-white">
                    <Share2 className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-xl md:text-3xl font-bold text-white leading-snug">{product.name}</h1>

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
              )}`;

code = code.replace(oldProductInfo, newProductInfo);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

