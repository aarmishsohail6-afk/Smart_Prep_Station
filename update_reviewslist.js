
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shop/ReviewsList.tsx", "utf8");

// Add state and X icon
code = code.replace(`import { Star, ThumbsUp, BadgeCheck } from "lucide-react";`, `import { Star, ThumbsUp, BadgeCheck, X } from "lucide-react";`);
code = code.replace(`const [counts, setCounts]`, `const [selectedMedia, setSelectedMedia] = useState<string | null>(null);\n  const [counts, setCounts]`);

// Replace the <a> wrapper with <button>
const oldMediaBlock = `<a href={img} target="_blank" rel="noopener noreferrer" key={i} className="shrink-0 cursor-pointer block hover:opacity-80 transition-opacity">`;
const newMediaBlock = `<button type="button" onClick={() => setSelectedMedia(img)} key={i} className="shrink-0 cursor-pointer block hover:opacity-80 transition-opacity">`;
code = code.replace(oldMediaBlock, newMediaBlock);
// We might need a regex if indentation differs, but let us try global regex.
code = code.replace(/<a href=\{img\} target="_blank" rel="noopener noreferrer" key=\{i\} className="shrink-0 cursor-pointer block hover:opacity-80 transition-opacity">/g, newMediaBlock);
code = code.replace(/<\/a>/g, `</button>`);

// Wait, replacing ALL </a> might be dangerous if there are other links. Let us check if there are other <a> tags.

