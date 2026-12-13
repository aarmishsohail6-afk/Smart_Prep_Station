
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

code = code.replace(
  `{addedToCart
                  ? "Added!"
                  : hasVariantGroups && !allGroupsSelected
                  ? "Select Options"
                  : isOutOfStock
                  ? "Out of Stock"
                  : "Add to Cart"}`,
  `{addedToCart
                  ? "Added!"
                  : isOutOfStock
                  ? "Out of Stock"
                  : "Add to Cart"}`
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

