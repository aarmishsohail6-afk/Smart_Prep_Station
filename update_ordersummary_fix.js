
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx", "utf8");

code = code.replace("const { items, total } = useCartStore();", "const { items: cartItems, buyNowItem } = useCartStore();\n  const items = buyNowItem ? [buyNowItem] : cartItems;");
code = code.replace("const subtotal = total();", "const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/shop/OrderSummary.tsx", code);

