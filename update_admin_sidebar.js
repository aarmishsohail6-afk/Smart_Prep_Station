
const fs = require("fs");
let code = fs.readFileSync("c:/Users/sohail/Desktop/trendify/components/admin/AdminSidebar.tsx", "utf8");

const oldMobile = `      {/* Mobile sidebar */}
      {isMobileSidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm md:hidden"
            onClick={closeMobileSidebar}
          />
          <aside className="fixed top-0 left-0 bottom-0 w-72 bg-[#050226] border-r border-[rgba(255,255,255,0.08)] z-50 flex flex-col md:hidden">
  <div className="flex items-center justify-between px-5 py-5 border-b border-[rgba(255,255,255,0.08)]">
    <span className="text-xl font-bold text-[#F7FF00]">SmartPrep Station</span>
    <button
      onClick={closeMobileSidebar}
      className="text-[#BFBFBF] hover:text-white transition-colors"
    >
      <X className="w-5 h-5" />
    </button>
  </div>
  <nav className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#1A117A]">
    {links.map(({ href, label, icon: Icon, exact }) => {
      const active = isActive(href, exact);
      return (
        <Link
          key={href}
          href={href}
          onClick={closeMobileSidebar}
          className={\`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors \${
            active
              ? "bg-[#F7FF00]/10 text-[#F7FF00]"
              : "text-[#BFBFBF] hover:text-white hover:bg-[#1A117A]"
          }\`}
        >
          <Icon className="w-4.5 h-4.5 shrink-0" />
          <span>{label}</span>
        </Link>
      );
    })}
  </nav>
</aside>
        </>
      )}`;

const newMobile = `      {/* Mobile sidebar */}
      <>
        <div
          className={\`fixed inset-0 bg-black/60 z-40 backdrop-blur-sm transition-opacity duration-300 md:hidden \${
            isMobileSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }\`}
          onClick={closeMobileSidebar}
        />
        <aside 
          className={\`fixed top-0 left-0 bottom-0 w-72 bg-[#050226] border-r border-[rgba(255,255,255,0.08)] z-50 flex flex-col md:hidden transition-transform duration-300 \${
            isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }\`}
        >
          <div className="flex items-center justify-between px-5 py-5 border-b border-[rgba(255,255,255,0.08)]">
            <span className="text-xl font-bold text-[#F7FF00]">SmartPrep Station</span>
            <button
              onClick={closeMobileSidebar}
              className="text-[#BFBFBF] hover:text-white transition-colors p-2 -mr-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#1A117A]">
            {links.map(({ href, label, icon: Icon, exact }) => {
              const active = isActive(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMobileSidebar}
                  className={\`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors \${
                    active
                      ? "bg-[#F7FF00]/10 text-[#F7FF00]"
                      : "text-[#BFBFBF] hover:text-white hover:bg-[#1A117A]"
                  }\`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>
      </>`;

// Need to handle exact spacing and newlines
const oldMobileNorm = oldMobile.replace(/\r\n/g, "\n");
const fileNorm = code.replace(/\r\n/g, "\n");
const updated = fileNorm.replace(oldMobileNorm, newMobile);

fs.writeFileSync("c:/Users/sohail/Desktop/trendify/components/admin/AdminSidebar.tsx", updated);

