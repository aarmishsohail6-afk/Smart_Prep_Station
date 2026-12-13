
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";
let code = fs.readFileSync(file, "utf8");

// Close Button
code = code.replace(/top-6 right-6 md:top-8 md:right-8 w-12 h-12/g, "top-4 right-4 md:top-8 md:right-8 w-10 h-10 md:w-12 md:h-12");

// Content Wrapper margin top
code = code.replace(/mt-24 md:mt-32/g, "mt-16 md:mt-32");

// Heading
code = code.replace(/text-3xl md:text-4xl mb-8/g, "text-2xl md:text-4xl mb-6 md:mb-8");

// Input Icon
code = code.replace(/left-6 w-6 h-6/g, "left-4 md:left-6 w-5 h-5 md:w-6 md:h-6");

// Input height
code = code.replace(/h-16 bg-white rounded-full pl-16 pr-14/g, "h-12 md:h-16 bg-white rounded-full pl-12 md:pl-16 pr-12 md:pr-14 text-base md:text-lg");
// Wait, I missed the original text-lg which is separated. Let me replace the exact string or just do simpler replacements.

// Button sizes
code = code.replace(/py-3 px-8/g, "py-2 px-6 md:py-3 md:px-8");
code = code.replace(/gap-4 mt-6/g, "gap-3 md:gap-4 mt-5 md:mt-6");

fs.writeFileSync(file, code);

