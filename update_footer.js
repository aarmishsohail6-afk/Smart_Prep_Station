
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/FooterContent.tsx";

const code = `"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { ChevronDown } from "lucide-react";

const FOOTER_SECTIONS = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/products" },
      { label: "Featured", href: "/products?isFeatured=true" },
      { label: "Bundle Deals", href: "/products?isBundleDeal=true" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Earn with Us",
    links: [
      { label: "Affiliate Program", href: "/affiliate" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Track Order", href: "/track-order" },
      { label: "Returns Policy", href: "/refund-policy" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Shipping Policy", href: "/shipping-policy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export default function FooterContent() {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const pathname = usePathname();

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <div className="bg-[#050226] border-t border-[rgba(255,255,255,0.08)] mt-20">
      <div className="max-w-7xl mx-auto px-4 py-10 md:py-16">
        <div className="flex flex-col md:grid md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-8 lg:gap-12">
          <div className="lg:col-span-2 mb-8 md:mb-0">
            <Link href="/" className="text-2xl font-bold">
              <span className="text-white">SmartPrep</span>{" "}
              <span className="text-[#F7FF00]">Station</span>
            </Link>
            <p className="text-[#BFBFBF] mt-3 text-sm max-w-xs leading-relaxed">
              Ace Your Exams with premium study materials.
            </p>
            <div className="flex gap-3 mt-6">
              <a
                href="https://api.whatsapp.com/send/?phone=923343520477&text=Hi%21+I+have+a+question+about+a+product%2Fitem+in+your+store.+Can+you+help+me%3F&type=phone_number&app_absent=0"
                aria-label="WhatsApp"
                className="w-9 h-9 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg flex items-center justify-center text-[#BFBFBF] hover:text-[#F7FF00] hover:border-[#F7FF00]/50 transition-colors"
              >
                <FaWhatsapp size={16} />
              </a>
              <a
                href="https://www.instagram.com/smartprep_station?stkn=dXZpamQzbXJ2c3Rj"
                aria-label="Instagram"
                className="w-9 h-9 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg flex items-center justify-center text-[#BFBFBF] hover:text-[#F7FF00] hover:border-[#F7FF00]/50 transition-colors"
              >
                <FaInstagram size={16} />
              </a>
              <a
                href="mailto:smartprepstation@gmail.com"
                aria-label="Email"
                className="w-9 h-9 bg-[#1A117A] border border-[rgba(255,255,255,0.08)] rounded-lg flex items-center justify-center text-[#BFBFBF] hover:text-[#F7FF00] hover:border-[#F7FF00]/50 transition-colors"
              >
                <MdEmail size={16} />
              </a>
            </div>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title} className="border-b border-[rgba(255,255,255,0.08)] md:border-none">
              <button
                onClick={() => toggleSection(section.title)}
                className="flex justify-between items-center w-full py-4 md:py-0 md:cursor-default"
              >
                <h3 className="text-white font-semibold md:mb-4">{section.title}</h3>
                <ChevronDown
                  className={\`w-5 h-5 text-[#BFBFBF] transition-transform duration-300 md:hidden \${
                    openSection === section.title ? "rotate-180 text-white" : ""
                  }\`}
                />
              </button>
              <div
                className={\`overflow-hidden transition-all duration-300 ease-in-out md:max-h-none md:opacity-100 \${
                  openSection === section.title ? "max-h-96 opacity-100 pb-4" : "max-h-0 opacity-0 md:pb-0"
                }\`}
              >
                <ul className="space-y-3 md:space-y-2">
                  {section.links.map((link) => {
                    const isActive = pathname === link.href || pathname === link.href.split("?")[0];
                    return (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className={\`text-sm transition-colors \${
                            isActive 
                              ? "text-white font-bold" 
                              : "text-[#BFBFBF] hover:text-white hover:font-bold"
                          }\`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 pt-6 border-t border-[rgba(255,255,255,0.08)] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#8B8B8B] text-sm text-center md:text-left">
            &copy; {new Date().getFullYear()} SmartPrep Station. All rights reserved.
          </p>
          <p className="text-[#6B6B8D] text-xs text-center md:text-right">Made with love in Pakistan</p>
        </div>
      </div>
    </div>
  );
}
`;

fs.writeFileSync(file, code);

