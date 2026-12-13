const fs = require('fs');
const file = 'c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx';
let content = fs.readFileSync(file, 'utf8');

const newGallery = `            {/* Image Gallery */}
            <div className="space-y-4">
              <div 
                className="relative aspect-square bg-[#1A117A] rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.08)]"
                onMouseEnter={() => setIsZooming(true)}
                onMouseLeave={() => setIsZooming(false)}
                onMouseMove={(e) => {
                  const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - left) / width) * 100;
                  const y = ((e.clientY - top) / height) * 100;
                  setZoomPos({ x, y });
                }}
              >
                {!activeMedia ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <ShoppingCart className="w-16 h-16 text-gray-600" />
                  </div>
                ) : activeMedia.type === 'VIDEO' ? (
                  <video src={activeMedia.url} controls autoPlay className="w-full h-full object-cover relative z-10" />
                ) : (
                  <img
                    src={activeMedia.url}
                    alt={activeMedia.alt || product.name}
                    className={\`w-full h-full object-cover transition-transform duration-100 \${isZooming ? 'scale-[2.5] cursor-zoom-in' : 'scale-100 cursor-crosshair'}\`}
                    style={isZooming ? { transformOrigin: \`\${zoomPos.x}% \${zoomPos.y}%\` } : {}}
                  />
                )}

                {discount > 0 && (
                  <div className="absolute top-4 left-4 bg-[#F7FF00] text-[#0C064D] text-sm font-bold px-3 py-1 rounded-full z-20 pointer-events-none">
                    -{discount}%
                  </div>
                )}
              </div>

              {allMedia.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 mt-4">
                  {allMedia.map((m, index) => (
                    <button
                      key={\`\${m.id}-\${index}\`}
                      onClick={() => setActiveMediaIndex(index)}
                      className={\`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors \${
                        activeMediaIndex === index ? "border-[#F7FF00]" : "border-[rgba(255,255,255,0.12)] hover:border-[#F7FF00]/50"
                      }\`}
                    >
                      {m.type === 'VIDEO' ? (
                        <div className="relative w-full h-full bg-[#232161] flex items-center justify-center">
                          <Play className="w-6 h-6 text-[#F7FF00] fill-current" />
                        </div>
                      ) : (
                        <img src={m.url} alt={m.alt} className="w-full h-full object-cover" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>`;

const startIdx = content.indexOf('{/* Image Gallery */}');
const endIdx = content.indexOf('{/* Product Info */}');
if (startIdx === -1 || endIdx === -1) {
    console.log('could not find boundaries');
    process.exit(1);
}

content = content.substring(0, startIdx) + newGallery + '\n\n            ' + content.substring(endIdx);
fs.writeFileSync(file, content);
console.log('Done');
