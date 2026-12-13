const fs = require('fs');

let heroCode = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/shop/HeroSection.tsx', 'utf8');

// The messed up part
const badHanging = `              </div>
                ))}
              </div>
            </motion.div>`;

const goodHanging = `              </div>
            </motion.div>`;

// Let's just fix it by string replacement.
// But first I should checkout from git and apply it properly.
