
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/app/(admin)/admin/affiliates/page.tsx", "utf8");

const oldTable = `<div className="bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-xl overflow-hidden">
                      <table className="w-full text-left text-sm">`;
const newTable = `<div className="bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-xl overflow-hidden">
                      <div className="overflow-x-auto w-full">
                        <table className="w-full text-left text-sm">`;

const oldEnd = `                        </table>
                    </div>`;
const newEnd = `                        </table>
                      </div>
                    </div>`;

// Replace using string replacement
code = code.replace(oldTable, newTable);
// There are multiple </table>, let us just replace it with regex matching the specific structure if needed,
// but since I know it is inside the commission history block:
code = code.replace(/<\/table>\s*<\/div>\s*<\/div>\s*<\/>\s*\)\s*}/, "</table>\n                      </div>\n                    </div>\n                  </div>\n                </>\n              )\n            }");

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/app/(admin)/admin/affiliates/page.tsx", code);

