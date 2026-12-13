const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx', 'utf8');

// Replace DEFAULT_BANNERS
const newDefault = `const DEFAULT_BANNERS: Banner[] = [
  {
    id: "1",
    title: "Ace Your AKU-EB Exams",
    subtitle: "Access premium past papers, expert notes, and complete SLO-based resources to secure your top grades.",
    buttonText: "Shop Resources",
    buttonLink: "/products",
    bgColor: "#050226",
    imageUrl: "",
  },
  {
    id: "2",
    title: "Comprehensive Study Resources",
    subtitle: "Everything you need from high-yield notes to complete syllabus coverage, curated by top educators.",
    buttonText: "See New Arrivals",
    buttonLink: "/products?sort=newest",
    bgColor: "#09043d",
    imageUrl: "",
  },
  {
    id: "3",
    title: "Instant Digital Access",
    subtitle: "Download your study materials instantly and start preparing for your exams right away.",
    buttonText: "Shop & Save",
    buttonLink: "/products",
    bgColor: "#0d0659",
    imageUrl: "",
  },
];`;

code = code.replace(/const DEFAULT_BANNERS: Banner\[\] = [\s\S]*?\];/, newDefault);

// Now fix the padding for the carousel
code = code.replace(
  /className="relative max-w-7xl mx-auto px-4 py-12 md:py-20 w-full"/,
  'className="relative max-w-7xl mx-auto px-4 pt-12 pb-24 md:py-20 w-full"'
);

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx', code);
