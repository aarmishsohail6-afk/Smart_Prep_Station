const fs = require('fs');
const path = require('path');

const funcs = ["sendVerificationEmail", "sendPasswordResetEmail", "sendOrderConfirmationEmail", "sendOrderStatusEmail", "sendShippingNotificationEmail", "sendWelcomeEmail", "sendAdminNewOrderNotification", "sendAbandonedCartEmail"];

function searchWord(dir) {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat && stat.isDirectory()) {
            if (!fullPath.includes('node_modules') && !fullPath.includes('.next') && !fullPath.includes('.git')) {
                searchWord(fullPath);
            }
        } else {
            if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
                const content = fs.readFileSync(fullPath, 'utf8');
                funcs.forEach(f => {
                    if (content.includes(f)) {
                        console.log(f + " -> " + fullPath);
                    }
                });
            }
        }
    });
}
searchWord(process.cwd());
