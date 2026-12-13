
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shop/ReviewStep.tsx", "utf8");

code = code.replace("const { items, clearCart } = useCartStore();", "const { items: cartItems, buyNowItem, clearCart, setBuyNowItem } = useCartStore();\n  const items = buyNowItem ? [buyNowItem] : cartItems;");

code = code.replace("clearCart();", "if (buyNowItem) { setBuyNowItem(null); } else { clearCart(); }");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shop/ReviewStep.tsx", code);

