const fs = require('fs');
const path = require('path');

const dir = path.join(process.cwd(), 'lib/emails');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace colors
  content = content.replace(/color: ["']#111111["']/g, 'color: "#FFFFFF"');
  content = content.replace(/color: ["']#444444["']/g, 'color: "#BFBFBF"');
  content = content.replace(/color: ["']#666666["']/g, 'color: "#8B8B8B"');
  content = content.replace(/color: ["']#888888["']/g, 'color: "#8B8B8B"');
  content = content.replace(/color: ["']#333333["']/g, 'color: "#BFBFBF"');
  content = content.replace(/backgroundColor: ["']#f9fafb["']/g, 'backgroundColor: "#1A117A"');
  content = content.replace(/backgroundColor: ["']#f3f4f6["']/g, 'backgroundColor: "#232161"');
  content = content.replace(/backgroundColor: ["']#fef3c7["']/g, 'backgroundColor: "rgba(247, 255, 0, 0.1)"');
  content = content.replace(/color: ["']#d97706["']/g, 'color: "#F7FF00"');
  content = content.replace(/borderTop: ["']1px solid #eeeeee["']/g, 'borderTop: "1px solid #3A2FA0"');
  content = content.replace(/borderBottom: ["']1px solid #eeeeee["']/g, 'borderBottom: "1px solid #3A2FA0"');
  content = content.replace(/border: ["']1px solid #eeeeee["']/g, 'border: "1px solid #3A2FA0"');

  // Replace text
  content = content.replace(/Trendistan/g, 'SmartPrep Station');
  content = content.replace(/trendistan\.com/g, 'smartprepstation.com');
  
  fs.writeFileSync(filePath, content);
}
console.log('Done replacing styles and brand names.');
