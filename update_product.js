
const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx', 'utf8');

const injection = \
                  {discount > 0 && (
                    <div className=\x22absolute top-4 left-4 bg-[#F7FF00] text-[#0C064D] text-sm font-bold px-3 py-1 rounded-full z-20 pointer-events-none\x22>
                      -{discount}%
                    </div>
                  )}

                  {allMedia.length > 1 && (
                    <>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setActiveMediaIndex((prev) => (prev === 0 ? allMedia.length - 1 : prev - 1));
                        }}
                        className=\x22absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 text-white rounded-full flex items-center justify-center md:hidden z-30 pointer-events-auto\x22
                      >
                        <ChevronLeft className=\x22w-5 h-5\x22 />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setActiveMediaIndex((prev) => (prev === allMedia.length - 1 ? 0 : prev + 1));
                        }}
                        className=\x22absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 text-white rounded-full flex items-center justify-center md:hidden z-30 pointer-events-auto\x22
                      >
                        <ChevronRight className=\x22w-5 h-5\x22 />
                      </button>
                      <div className=\x22absolute bottom-4 right-4 bg-black/60 text-white text-xs px-2 py-1 rounded-md md:hidden z-30 pointer-events-none font-medium\x22>
                        \ / \
                      </div>
                    </>
                  )}
\;

code = code.replace(
  /\{discount > 0 && \\([\\s\\S]*?-\\{discount\\}%[\\s\\S]*?<\\/div>\\s*\\)\\}/,
  injection
);

// We need to fix the template string inside the JSX
code = code.replace(
  /\\\$\\{activeMediaIndex \+ 1\\} \/ \\\$\\{allMedia\.length\\}/,
  '{activeMediaIndex + 1} / {allMedia.length}'
);

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx', code);

