
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx", "utf8");

code = code.replace("const { items } = useCartStore();", "const { items: cartItems, buyNowItem } = useCartStore();\n  const items = buyNowItem ? [buyNowItem] : cartItems;");
code = code.replace("const subtotal = items.reduce", "const subtotal = items.reduce"); // already correct

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx", code);

