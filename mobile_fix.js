const fs = require('fs');

// HERO SECTION
let heroCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx', 'utf8');

heroCode = heroCode.replace(
  /<div className="flex flex-wrap gap-4">/,
  '<div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">'
);
heroCode = heroCode.replace(
  /className="flex items-center gap-2 bg-\[#F7FF00\] hover:bg-\[#e6ed00\] text-\[#0C064D\] font-bold py-4 px-8 rounded-full transition-all duration-200 hover:scale-105 text-lg"/g,
  'className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D] font-bold py-3.5 sm:py-4 px-8 rounded-xl sm:rounded-full transition-all duration-200 hover:scale-105 text-base sm:text-lg"'
);
heroCode = heroCode.replace(
  /className="flex items-center gap-2 border border-\[#F7FF00\] text-white hover:text-\[#F7FF00\] font-medium py-4 px-8 rounded-xl transition-all duration-200 text-lg"/g,
  'className="w-full sm:w-auto flex items-center justify-center gap-2 border border-[rgba(255,255,255,0.1)] sm:border-[#F7FF00] bg-[#1A117A] sm:bg-transparent text-white hover:text-[#F7FF00] font-medium py-3.5 sm:py-4 px-8 rounded-xl transition-all duration-200 text-base sm:text-lg"'
);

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
              </div>`;

heroCode = heroCode.replace(
  /<div className="flex gap-8 pt-4">[\s\S]*?<\/div>\s*<\/div>/,
  newStats + '\n<\/div>'
);
fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx', heroCode);


// CATEGORIES SECTION
let catCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/CategoriesSection.tsx', 'utf8');
const origGrid = '<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">';
const newGrid = `
          <div className="grid grid-cols-2 sm:hidden gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id + '_mobile'}
                href={\`/\${cat.slug}\`}
                className="flex items-center p-3 rounded-2xl bg-[#1A117A] border border-[rgba(255,255,255,0.08)] gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0C064D] border border-[rgba(255,255,255,0.05)] flex items-center justify-center shrink-0">
                  <span className="text-[#F7FF00] font-bold text-lg">{cat.name.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-sm truncate">{cat.name}</h3>
                </div>
                <ArrowRight className="w-4 h-4 text-[#BFBFBF] shrink-0" />
              </Link>
            ))}
          </div>

          <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-5">
`;

catCode = catCode.replace(origGrid, newGrid);
catCode = catCode.replace(/<\/div>\s*<\/div>\s*<\/section>/, '</div>\n        </div>\n      </section>');
fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/shop/CategoriesSection.tsx', catCode);
