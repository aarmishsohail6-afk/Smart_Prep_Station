const fs = require('fs');

let heroCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx', 'utf8');

// 1. Theme colors
heroCode = heroCode.replace(/bg-zinc-900\/80/g, 'bg-[#1A117A]/80');
heroCode = heroCode.replace(/border-zinc-800/g, 'border-[rgba(255,255,255,0.08)]');
heroCode = heroCode.replace(/bg-green-400\/10/g, 'bg-[#F7FF00]/10');
heroCode = heroCode.replace(/text-green-400/g, 'text-[#F7FF00]');
heroCode = heroCode.replace(/bg-zinc-800\/90/g, 'bg-[#1A117A]/90');
heroCode = heroCode.replace(/bg-zinc-500/g, 'bg-[#2e2c6d]');
heroCode = heroCode.replace(/hover:bg-zinc-400/g, 'hover:bg-[#333172]');
heroCode = heroCode.replace(/bg-zinc-800\/80/g, 'bg-[#1A117A]/80');
heroCode = heroCode.replace(/bg-zinc-900/g, 'bg-[#050226]');
heroCode = heroCode.replace(/<span className="text-white">Trendistan<\/span>/g, '<><span className="text-white">SmartPrep</span>{" "}<span className="text-[#F7FF00]">Station</span></>');
heroCode = heroCode.replace(/Premium Digital Products Store/g, 'Premium Study Materials Store');
heroCode = heroCode.replace(/className="absolute inset-0 bg-black\/40"/g, 'className="absolute inset-0 bg-[#050226]/40"');

// 2. floating card size
heroCode = heroCode.replace(
  /relative w-full aspect-square max-w-lg mx-auto/,
  'relative w-full aspect-square max-w-sm xl:max-w-md mx-auto'
);

// 3. Button wrap
heroCode = heroCode.replace(
  /<div className="flex flex-wrap gap-4">/,
  '<div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">'
);

// 4. Button 1
heroCode = heroCode.replace(
  /className="flex items-center gap-2 bg-\[#F7FF00\] hover:bg-\[#e6ed00\] text-\[#0C064D\] font-bold py-4 px-8 rounded-full transition-all duration-200 hover:scale-105 text-lg"/g,
  'className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D] font-bold py-3.5 sm:py-4 px-8 rounded-xl sm:rounded-full transition-all duration-200 hover:scale-105 text-base sm:text-lg"'
);

// 5. Button 2
heroCode = heroCode.replace(
  /className="flex items-center gap-2 border border-\[#F7FF00\] text-white hover:text-\[#F7FF00\] font-medium py-4 px-8 rounded-xl transition-all duration-200 text-lg"/g,
  'className="w-full sm:w-auto flex items-center justify-center gap-2 border border-[rgba(255,255,255,0.1)] sm:border-[#F7FF00] bg-[#1A117A] sm:bg-transparent text-white hover:text-[#F7FF00] font-medium py-3.5 sm:py-4 px-8 rounded-xl transition-all duration-200 text-base sm:text-lg"'
);

// 6. Stats - match perfectly the block up to AnimatePresence
const startIdx = heroCode.indexOf('<div className="flex gap-8 pt-4">');
if (startIdx > -1) {
  const endIdx = heroCode.indexOf('</motion.div>', startIdx);
  if (endIdx > -1) {
    const originalText = heroCode.substring(startIdx, endIdx);
    
    const newStats = `<div className="flex items-center justify-between bg-[#1A117A] md:bg-transparent border border-[rgba(255,255,255,0.08)] md:border-0 rounded-2xl p-4 md:p-0 md:pt-4 mt-6 md:mt-0 md:gap-8">
                {[
                  { value: "5+ Yrs", label: "EXPERIENCE" },
                  { value: "10K+", label: "STUDENTS" },
                  { value: "4.9<span class='text-[#F7FF00]'>★</span>", label: "RATING" },
                ].map(({ value, label }, idx) => (
                  <div key={label} className={\`flex-1 text-center md:text-left \${idx !== 2 ? 'border-r border-[rgba(255,255,255,0.08)] md:border-0' : ''}\`}>
                    <p className="text-base sm:text-xl md:text-2xl font-bold text-white" dangerouslySetInnerHTML={{ __html: value }} />
                    <p className="text-[#8B8B8B] text-[10px] sm:text-sm mt-1 md:mt-0 uppercase">{label}</p>
                  </div>
                ))}
              </div>
            `;
              
    heroCode = heroCode.replace(originalText, newStats);
  }
}

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx', heroCode);
