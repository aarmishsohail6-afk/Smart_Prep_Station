const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/app/globals.css');

let text = code.toString('utf8');
text = text.replace(/\0/g, ''); // remove null bytes
const marker = '/* Hide native search clear buttons */';
const index = text.indexOf(marker);
if (index !== -1) {
    text = text.substring(0, index);
}

text += `
/* Hide native search clear buttons */
input[type="search"]::-webkit-search-decoration,
input[type="search"]::-webkit-search-cancel-button,
input[type="search"]::-webkit-search-results-button,
input[type="search"]::-webkit-search-results-decoration {
  -webkit-appearance: none;
}
input::-ms-clear {
  display: none;
}
input[type="text"]::-webkit-search-decoration,
input[type="text"]::-webkit-search-cancel-button {
  -webkit-appearance: none;
}
`;

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/app/globals.css', text, 'utf8');
