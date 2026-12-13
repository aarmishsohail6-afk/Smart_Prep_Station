
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", "utf8");

const restoredLinks = `
                  <>
                    <Link
                      href="/account/profile"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      My Orders
                    </Link>
                    <Link
                      href="/account/wishlist"
                      onClick={toggleMobileMenu}
                      className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                    >
                      <Heart className="w-4 h-4" />
                      Wishlist
                    </Link>
                    {(session.user as any).role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={toggleMobileMenu}
                        className="flex items-center gap-3 px-3 py-2.5 text-[#e2dfff] hover:text-white hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                      >
                        <Settings className="w-4 h-4" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        toggleMobileMenu();
                        signOut({ callbackUrl: "/" });
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 hover:bg-[#1A117A] rounded-xl transition-colors text-sm"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </>
`;

code = code.replace(
  /<nav className="space-y-0\.5">[\s\S]*?\{session\?\.user \? \([\s\S]*?<>[\s\S]*?<Link[\s\S]*?href="\/account"[\s\S]*?<\/Link>[\s\S]*?\{\(session\.user as any\)\.role === "ADMIN" && \([\s\S]*?<\/Link>\s*\)\}[\s\S]*?<button[\s\S]*?<\/button>\s*<\/>/,
  `<nav className="space-y-0.5">\n                {session?.user ? (\n${restoredLinks}`
);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/layout/MobileNav.tsx", code);

