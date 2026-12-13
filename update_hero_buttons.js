
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx", "utf8");

const secondaryCode = `
                  <Link
                    href={["/products", "/products?isFeatured=true", "/products?isBundleDeal=true"][index % 3]}
                    className="flex items-center justify-center w-full sm:w-auto gap-2 border border-[rgba(255,255,255,0.1)] sm:border-[#F7FF00] bg-[#1A117A] sm:bg-transparent text-white hover:text-[#F7FF00] font-medium py-3.5 sm:py-4 px-8 rounded-xl transition-all duration-200 text-base sm:text-lg"
                  >
                    {["All Products", "Featured", "Bundle Deals"][index % 3]} <ArrowRight className="w-5 h-5" />
                  </Link>
`;

code = code.replace(
  /<Link\s*href="\/products\?sort=newest"[\s\S]*?New Arrivals <ArrowRight className="w-5 h-5" \/>\s*<\/Link>/,
  secondaryCode.trim()
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx", code);

