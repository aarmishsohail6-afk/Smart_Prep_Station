const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const keyMatch = env.match(/GROQ_API_KEY=["']?(.*?)["']?(\n|$)/);
const key = keyMatch ? keyMatch[1] : null;

if (!key) {
  console.log("No key found");
  process.exit(1);
}

fetch('https://api.groq.com/openai/v1/models', {
  headers: { 'Authorization': 'Bearer ' + key }
})
.then(r => r.json())
.then(d => {
  if (d.data) {
    console.log(d.data.map(m => m.id));
  } else {
    console.log("Error:", d);
  }
})
.catch(console.error);

