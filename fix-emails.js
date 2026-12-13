const fs = require('fs');
const path = require('path');

const dir = path.join(process.cwd(), 'lib/emails');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Fix white boxes to SPS elevated blue
  content = content.replace(/backgroundColor: ["']#f4f4f5["']/g, 'backgroundColor: "#232161"');
  
  // Fix green colors to neon yellow
  content = content.replace(/color: ["']#16a34a["']/g, 'color: "#F7FF00"');
  content = content.replace(/color: ["']#4ADE80["']/g, 'color: "#F7FF00"');
  
  // Fix timeline colors in OrderStatusEmail
  content = content.replace(/backgroundColor: i <= currentIndex \? ["']#4ADE80["'] : ["']#e5e5e5["']/g, 'backgroundColor: i <= currentIndex ? "#F7FF00" : "#232161"');
  content = content.replace(/color: i <= currentIndex \? ["']#000000["'] : ["']#999999["']/g, 'color: i <= currentIndex ? "#0C064D" : "#8B8B8B"');
  content = content.replace(/color: i <= currentIndex \? ["']#111["'] : ["']#999["']/g, 'color: i <= currentIndex ? "#FFFFFF" : "#8B8B8B"');
  
  // Fix dividers/borders
  content = content.replace(/borderColor: ["']#eeeeee["']/g, 'borderColor: "#3A2FA0"');
  content = content.replace(/borderColor: ["']#dddddd["']/g, 'borderColor: "#3A2FA0"');
  
  // Fix leftover greys
  content = content.replace(/color: ["']#999999["']/g, 'color: "#8B8B8B"');
  content = content.replace(/color: ["']#999["']/g, 'color: "#8B8B8B"');
  content = content.replace(/color: ["']#111["']/g, 'color: "#FFFFFF"');

  fs.writeFileSync(filePath, content);
}
console.log('Fixed specific colors');
