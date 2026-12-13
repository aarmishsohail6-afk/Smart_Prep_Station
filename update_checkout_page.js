
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/checkout/page.tsx", "utf8");

code = code.replace("const { items } = useCartStore();", "const { items: cartItems, buyNowItem } = useCartStore();\n  const items = buyNowItem ? [buyNowItem] : cartItems;");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/checkout/page.tsx", code);

