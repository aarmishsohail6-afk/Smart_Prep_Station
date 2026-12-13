
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shop/ReviewsList.tsx", "utf8");

code = code.replace(`import { Star, ThumbsUp, BadgeCheck } from "lucide-react";`, `import { Star, ThumbsUp, BadgeCheck, X } from "lucide-react";`);
code = code.replace(`const [counts, setCounts]`, `const [selectedMedia, setSelectedMedia] = useState<string | null>(null);\n  const [counts, setCounts]`);

code = code.replace(/<a href=\{img\} target="_blank" rel="noopener noreferrer" key=\{i\} className="shrink-0 cursor-pointer block hover:opacity-80 transition-opacity">/g, `<button type="button" onClick={() => setSelectedMedia(img)} key={i} className="shrink-0 cursor-pointer block hover:opacity-80 transition-opacity">`);
code = code.replace(/<\/a>/g, `</button>`);

const modalHTML = `
      {selectedMedia && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedMedia(null)}>
          <button className="absolute top-4 right-4 text-white hover:text-gray-300 z-50 p-2" onClick={() => setSelectedMedia(null)}>
            <X className="w-8 h-8" />
          </button>
          <div className="relative max-w-5xl w-full max-h-[90vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {selectedMedia.toLowerCase().match(/\\.(mp4|webm|ogg|mov)$/) ? (
              <video src={selectedMedia} controls autoPlay className="max-w-full max-h-[90vh] object-contain rounded-xl" />
            ) : (
              <img src={selectedMedia} alt="Review media" className="max-w-full max-h-[90vh] object-contain rounded-xl" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
`;

code = code.replace(/<\/div>\n  \);\n}/, modalHTML);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shop/ReviewsList.tsx", code);

