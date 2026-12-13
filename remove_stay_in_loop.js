
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx";
let code = fs.readFileSync(file, "utf8");

const startStr = `<div className="mt-12 pt-8 border-t border-[rgba(255,255,255,0.08)]">`;
const endStr = `        <div className="mt-8 pt-6 border-t border-[rgba(255,255,255,0.08)] flex flex-col md:flex-row items-center justify-between gap-4">`;

if (code.includes(startStr) && code.includes(endStr)) {
    const startIdx = code.indexOf(startStr);
    const endIdx = code.indexOf(endStr);
    code = code.substring(0, startIdx) + code.substring(endIdx);
    fs.writeFileSync(file, code);
    console.log("Removed Stay in the loop");
} else {
    console.log("Could not find start or end string");
}

