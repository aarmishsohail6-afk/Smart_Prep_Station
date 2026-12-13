
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", "utf8");

// We need to implement a true buy now logic:
const newBuyNow = `                    onClick={() => {
                      if (isOutOfStock || (hasVariantGroups && !allGroupsSelected)) return;
                      const variantLabel = product.variantGroups
                        .map((g) => g.options.find((o) => o.id === selectedOptions[g.id])?.value)
                        .filter(Boolean)
                        .join(" / ");
                      useCartStore.getState().setBuyNowItem({
                        id: \`\${product.id}-\${selectedVariant?.id || "default"}\`,
                        productId: product.id,
                        variantId: selectedVariant?.id,
                        name: product.name,
                        unitPrice: currentPrice,
                        quantity,
                        image: images[0]?.url || "",
                        variant: variantLabel,
                      });
                      window.location.href = "/checkout";
                    }}`;

// Replace desktop Buy Now:
const oldDesktopBuyNow = `                    onClick={() => {
                      if (isOutOfStock || (hasVariantGroups && !allGroupsSelected)) return;
                      handleAddToCart();
                      window.location.href = "/checkout";
                    }}`;
code = code.replace(oldDesktopBuyNow, newBuyNow);

// Replace mobile Buy Now:
const oldMobileBuyNow = `              onClick={() => {
                if (isOutOfStock) return;
                handleAddToCart();
                window.location.href = "/checkout";
              }}`;
const newMobileBuyNow = `              onClick={() => {
                if (isOutOfStock || (hasVariantGroups && !allGroupsSelected)) return;
                const variantLabel = product.variantGroups
                  .map((g) => g.options.find((o) => o.id === selectedOptions[g.id])?.value)
                  .filter(Boolean)
                  .join(" / ");
                useCartStore.getState().setBuyNowItem({
                  id: \`\${product.id}-\${selectedVariant?.id || "default"}\`,
                  productId: product.id,
                  variantId: selectedVariant?.id,
                  name: product.name,
                  unitPrice: currentPrice,
                  quantity,
                  image: images[0]?.url || "",
                  variant: variantLabel,
                });
                window.location.href = "/checkout";
              }}`;
code = code.replace(oldMobileBuyNow, newMobileBuyNow);

// Also remove "Select Options" from Mobile Sticky Add to Cart
const oldMobileAddCartText = `{addedToCart
                  ? "Added!"
                  : hasVariantGroups && !allGroupsSelected
                  ? "Select Options"
                  : isOutOfStock
                  ? "Out of Stock"
                  : "Add to Cart"}`;
const newMobileAddCartText = `{addedToCart
                  ? "Added!"
                  : isOutOfStock
                  ? "Out of Stock"
                  : "Add to Cart"}`;
code = code.replace(oldMobileAddCartText, newMobileAddCartText);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(shop)/products/[slug]/page.tsx", code);

