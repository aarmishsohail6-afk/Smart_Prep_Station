
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/store/cart.ts", "utf8");

if (!code.includes("buyNowItem: CartItem | null")) {
  code = code.replace("items: CartItem[];", "items: CartItem[];\n  buyNowItem: CartItem | null;\n  setBuyNowItem: (item: CartItem | null) => void;");
  code = code.replace("items: [],", "items: [],\n      buyNowItem: null,\n      setBuyNowItem: (item) => set({ buyNowItem: item }),");
  
  fs.writeFileSync("c:/Users/sohail/Desktop/trendify/store/cart.ts", code);
}

