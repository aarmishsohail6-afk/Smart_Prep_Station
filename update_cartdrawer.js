
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/layout/CartDrawer.tsx", "utf8");

code = code.replace("const { items, removeItem, updateQuantity, total, totalPriceItems } = useCartStore();", "const { items, removeItem, updateQuantity, total, totalPriceItems, setBuyNowItem } = useCartStore();");
code = code.replace("onClick={closeCart}", "onClick={() => { closeCart(); setBuyNowItem(null); }}");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/layout/CartDrawer.tsx", code);

