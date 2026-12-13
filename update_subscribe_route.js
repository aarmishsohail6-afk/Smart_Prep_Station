
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/app/api/newsletter/subscribe/route.ts";
let code = fs.readFileSync(file, "utf8");

code = code.replace(/await sendNewsletterWelcomeEmail\(email, name \|\| "there", unsubscribeUrl\)/g, `await sendNewsletterWelcomeEmail({ to: email, name: name || "there", unsubscribeUrl })`);
code = code.replace(/\(err\)/g, `(err: any)`); // Fix the implicit any

fs.writeFileSync(file, code);

