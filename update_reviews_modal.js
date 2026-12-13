
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shop/ReviewsList.tsx", "utf8");

const modalHTML = `
      {selectedMedia && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedMedia(null)}>
          <button className="absolute top-4 right-4 text-white hover:text-[#F7FF00] z-50 p-2 transition-colors" onClick={() => setSelectedMedia(null)}>
            <X className="w-8 h-8" />
          </button>
          <div className="relative max-w-5xl w-full max-h-[90vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {selectedMedia.toLowerCase().match(/\\.(mp4|webm|ogg|mov)$/) ? (
              <video src={selectedMedia} controls autoPlay className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" />
            ) : (
              <img src={selectedMedia} alt="Review media" className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}`;

code = code.replace(/<\/div>\s*\);\s*\}\s*$/, modalHTML);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shop/ReviewsList.tsx", code);

