const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/WhyUsSection.tsx', 'utf8');

code = code.replace(
  /<div className="grid grid-cols-2 md:grid-cols-3 gap-6">/,
  '<div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">'
);
code = code.replace(
  /className="bg-\[#1A117A\] border border-\[rgba\(255,255,255,0\.08\)\] rounded-2xl p-6 hover:-translate-y-1 transition-transform duration-300"/g,
  'className="bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:-translate-y-1 transition-transform duration-300"'
);
code = code.replace(
  /className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 \${bg}`}/g,
  'className={`w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 ${bg}`}'
);
code = code.replace(
  /className="text-white font-bold text-lg mb-2"/g,
  'className="text-white font-bold text-sm sm:text-lg mb-1 sm:mb-2"'
);
code = code.replace(
  /className="text-\[#BFBFBF\] text-sm leading-relaxed"/g,
  'className="text-[#BFBFBF] text-[10px] sm:text-sm leading-relaxed"'
);
fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/shop/WhyUsSection.tsx', code);
