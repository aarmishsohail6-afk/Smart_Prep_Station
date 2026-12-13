
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", "utf8");

// Add state for top
code = code.replace(
  "const [isAffiliate, setIsAffiliate] = useState(false);",
  "const [isAffiliate, setIsAffiliate] = useState(false);\n  const [navTop, setNavTop] = useState(100);\n\n  useEffect(() => {\n    const handleScroll = () => {\n      setNavTop(Math.max(64, 100 - window.scrollY));\n    };\n    window.addEventListener(\"scroll\", handleScroll);\n    handleScroll();\n    return () => window.removeEventListener(\"scroll\", handleScroll);\n  }, []);"
);

// Update style={{ top: 64 }} to style={{ top: navTop }}
code = code.replace(/style=\{\{ top: 64 \}\}/g, "style={{ top: navTop }}");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", code);

