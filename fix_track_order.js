
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/track-order/page.tsx";
let code = fs.readFileSync(file, "utf8");

// Fix 1: Make icons and text smaller on mobile for the 5-step progress bar
code = code.replace(
  /className={\`w-8 h-8 rounded-full flex items-center justify-center text-xs/g,
  `className={\`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-xs`
);
code = code.replace(
  /<Check className="w-4 h-4" \/>/g,
  `<Check className="w-3 h-3 sm:w-4 sm:h-4" />`
);
code = code.replace(
  /className={\`text-xs mt-1\.5 text-center/g,
  `className={\`text-[9px] sm:text-xs mt-1.5 text-center`
);
code = code.replace(
  /className={\`flex-1 h-0\.5 mx-1/g,
  `className={\`flex-1 h-0.5 mx-0.5 sm:mx-1`
);

fs.writeFileSync(file, code);
console.log("Track order fixed");

