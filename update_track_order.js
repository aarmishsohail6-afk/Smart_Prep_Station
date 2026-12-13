
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/(shop)/track-order/page.tsx";
let code = fs.readFileSync(file, "utf8");

// Change item quantity text
const itemOld = `                          <p className="text-[#e2dfff]">
                            {item.productName} <span className="text-[#8B8B8B]">x{item.quantity}</span>
                          </p>
                          {variantName && (
                            <p className="text-[#8B8B8B] text-xs mt-0.5">{variantName}</p>
                          )}`;

const itemNew = `                          <p className="text-[#e2dfff]">
                            {item.productName}
                          </p>
                          {variantName && (
                            <p className="text-[#8B8B8B] text-xs mt-0.5 mb-0.5">{variantName}</p>
                          )}
                          <p className="text-[#8B8B8B] text-xs">
                            Qty: {item.quantity} &times; {formatPrice(item.totalPrice / item.quantity)}
                          </p>`;

code = code.replace(itemOld, itemNew);

// Change Shipping to show Free
const shippingOld = `                  <div className="flex justify-between text-[#BFBFBF]">
                    <span>Shipping</span>
                    <span>{formatPrice(order.shippingCost || 0)}</span>
                  </div>`;
const shippingNew = `                  <div className="flex justify-between text-[#BFBFBF]">
                    <span>Shipping</span>
                    <span>{order.shippingCost === 0 ? <span className="text-[#F7FF00] font-medium">Free</span> : formatPrice(order.shippingCost)}</span>
                  </div>`;

code = code.replace(shippingOld, shippingNew);

fs.writeFileSync(file, code);

