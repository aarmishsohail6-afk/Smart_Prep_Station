
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

const toRemove = `<button
                  onClick={handleWishlist}
                  className={\`w-14 h-14 flex items-center justify-center rounded-xl border transition-colors \${
                    inWishlist ? "border-red-500 bg-red-500/10 text-red-400" : "border-[rgba(255,255,255,0.12)] text-[#BFBFBF] hover:border-[#F7FF00]/50 hover:text-white"
                  }\`}
                >
                  <Heart className={\`w-5 h-5 \${inWishlist ? "fill-current" : ""}\`} />
                </button>
                <button
                  onClick={handleShare}
                  className="w-14 h-14 flex items-center justify-center rounded-xl border border-[rgba(255,255,255,0.12)] text-[#BFBFBF] hover:border-[#F7FF00]/50 hover:text-white transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                </button>`;

code = code.replace(toRemove, "");
fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

