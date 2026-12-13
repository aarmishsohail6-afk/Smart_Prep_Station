const fs = require('fs');
const path = require('path');

const file = path.join(process.cwd(), 'lib/email-templates.ts');
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/admin@trendistan\.com/g, 'smartprepstation@gmail.com');
content = content.replace(/background: #000;/g, 'background: #1A117A; border-bottom: 1px solid #3A2FA0;');
content = content.replace(/color: #4ADE80;/g, 'color: #F7FF00;');
content = content.replace(/background: #fff;/g, 'background: #0C064D;');
content = content.replace(/background: #f4f4f5;/g, 'background: #232161;');
content = content.replace(/color: #666;/g, 'color: #BFBFBF;');
content = content.replace(/color: #16a34a;/g, 'color: #F7FF00;');
content = content.replace(/color: #111;/g, 'color: #FFFFFF;');
content = content.replace(/color: #333;/g, 'color: #BFBFBF;');
content = content.replace(/border-top: 1px solid #eee;/g, 'border-top: 1px solid #3A2FA0;');

fs.writeFileSync(file, content, 'utf8');
