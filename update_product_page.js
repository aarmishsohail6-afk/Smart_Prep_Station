
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

code = code.replace(
  "<div className=\"max-w-7xl mx-auto px-4 py-8\">",
  "<div className=\"max-w-7xl mx-auto px-4 py-4 md:py-8\">"
);

code = code.replace(
  "className=\"flex items-center gap-2 text-sm text-[#BFBFBF] mb-8 flex-wrap\"",
  "className=\"hidden md:flex items-center gap-2 text-sm text-[#BFBFBF] mb-8 flex-wrap\""
);

code = code.replace(
  "className=\"relative aspect-square bg-[#1A117A] rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.08)]\"",
  "className=\"relative h-[45vh] md:h-auto md:aspect-square w-full bg-[#1A117A] rounded-[5px] md:rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.08)]\""
);

const oldPriceDiv = `<div>
              <p className="text-white font-bold">{formatPrice(currentPrice)}</p>
              {product.salePrice && (
                <p className="text-[#BFBFBF] text-xs line-through">{formatPrice(product.regularPrice)}</p>
              )}
            </div>`;

const newWhatsAppBtn = `<a
              href="https://api.whatsapp.com/send/?phone=923343520477&text=Hi%21+I+have+a+question+about+a+product%2Fitem+in+your+store.+Can+you+help+me%3F&type=phone_number&app_absent=0"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center shrink-0 w-12"
            >
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#25D366] mb-0.5">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.72.45 3.4 1.3 4.88L2 22l5.36-1.4a9.9 9.9 0 0 0 4.68 1.19h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.13-2.9-7A9.82 9.82 0 0 0 12.04 2zm0 18.11h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.55-3.7 8.24-8.25 8.24zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.17.24-.64.81-.78.97-.15.17-.29.19-.54.06-.25-.12-1.04-.38-1.99-1.22-.73-.66-1.23-1.46-1.37-1.71-.15-.24-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.24.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.42-.14-.01-.31-.01-.47-.01a.9.9 0 0 0-.65.31c-.22.24-.85.83-.85 2.03s.87 2.36.99 2.52c.12.17 1.71 2.6 4.13 3.65.58.25 1.03.4 1.38.51.58.19 1.11.16 1.53.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.06-.1-.22-.16-.47-.28z"/>
                </svg>
              </span>
              <span className="text-white text-[10px] font-medium leading-none">Chat</span>
            </a>`;

code = code.replace(oldPriceDiv, newWhatsAppBtn);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

