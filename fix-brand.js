const fs = require('fs');
const path = require('path');

function walkDir(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            if (!file.includes('node_modules') && !file.includes('.next') && !file.includes('.git')) {
                results = results.concat(walkDir(file));
            }
        } else {
            if (file.endsWith('.ts') || file.endsWith('.tsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walkDir(process.cwd());

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  
  if (content.includes('Trendistan')) {
    console.log('Replacing in: ' + file);
    // Replace "Trendistan" with "SPS" in titles and metadata
    content = content.replace(/Trendistan/g, 'SPS');
    fs.writeFileSync(file, content, 'utf8');
  }
}
console.log('Done replacing Trendistan with SPS.');
