const fs = require('fs');
const path = require('path');

function searchWord(dir, word) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            if (!file.includes('node_modules') && !file.includes('.next') && !file.includes('.git')) {
                results = results.concat(searchWord(file, word));
            }
        } else {
            if (file.endsWith('.ts') || file.endsWith('.tsx')) {
                const content = fs.readFileSync(file, 'utf8');
                if (content.includes(word)) {
                    results.push(file);
                }
            }
        }
    });
    return results;
}

const res = searchWord(process.cwd(), 'TRND');
console.log('Files still containing TRND:');
res.forEach(r => console.log(r));
