const fs = require('fs');
let code = fs.readFileSync('c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx', 'utf8');

// Fix grid columns for mobile
code = code.replace(
  /className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12"/,
  'className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 md:gap-12"'
);

// Make the first element span 2 cols on mobile
code = code.replace(
  /className="lg:col-span-2"/,
  'className="col-span-2 lg:col-span-2"'
);

// Fix the "Stay in the loop" in footer to match mobile design
const oldStay = `<div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-white font-semibold">Stay in the loop</h3>
              <p className="text-[#BFBFBF] text-sm mt-1">
                Get the latest deals straight to your inbox.
              </p>
            </div>
            <form
              onSubmit={handleSubscribe}
              className="flex gap-2 w-full md:w-auto"
            >
              {subscribed ? (
                <p className="text-[#F7FF00] text-sm font-medium">
                  Thanks for subscribing!
                </p>
              ) : (
                <div className="flex gap-2 w-full md:w-auto">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 md:w-64 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-white placeholder-[#8B8B8D] focus:outline-none focus:border-[#F7FF00] text-sm"
                  />
                  <button
                    type="submit"
                    className="bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D] font-bold px-5 py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap"
                  >
                    Subscribe
                  </button>
                </div>
              )}
            </form>
          </div>`;

const newStay = `<div className="flex flex-col items-center justify-center text-center gap-6">
            <div>
              <div className="w-12 h-12 bg-[#1A117A] rounded-full flex items-center justify-center mx-auto mb-4 border border-[rgba(255,255,255,0.08)]">
                 <MdEmail className="w-6 h-6 text-[#F7FF00]" />
              </div>
              <h3 className="text-white font-bold text-lg md:text-xl">Stay in the loop</h3>
              <p className="text-[#BFBFBF] text-sm mt-2 max-w-md mx-auto leading-relaxed">
                Get the latest discounts & new AKU-EB exam resources straight to your inbox.
              </p>
            </div>
            <form
              onSubmit={handleSubscribe}
              className="w-full max-w-md"
            >
              {subscribed ? (
                <p className="text-[#F7FF00] text-sm font-medium">
                  Thanks for subscribing!
                </p>
              ) : (
                <div className="flex flex-col gap-3 w-full">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-3 sm:py-3.5 text-white placeholder-[#8B8B8D] focus:outline-none focus:border-[#F7FF00] text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D] font-bold px-5 py-3 sm:py-3.5 rounded-xl text-sm transition-colors"
                  >
                    Subscribe
                  </button>
                </div>
              )}
            </form>
          </div>`;

code = code.replace(oldStay, newStay);

fs.writeFileSync('c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx', code);
