const GROQ_API_KEY = process.env.GROQ_API_KEY;fetch('https://api.groq.com/openai/v1/models', {
  headers: { 'Authorization': 'Bearer ' + GROQ_API_KEY }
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

