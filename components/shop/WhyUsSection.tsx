import { Truck, Shield, BookOpen, Star, Headphones, Package } from "lucide-react";

const FEATURES = [
  {
    icon: Truck,
    title: "Free Delivery Above PKR 5,000",
    description: "Nationwide courier shipping on physical study packs and orders.",
  },
  {
    icon: Shield,
    title: "Cash on Delivery",
    description: "Pay safely at your doorstep anywhere in Pakistan.",
  },
  {
    icon: BookOpen,
    title: "Educator Vetted",
    description: "Materials aligned with current AKU-EB syllabus and SLOs.",
  },
  {
    icon: Star,
    title: "Clear Print Quality",
    description: "Readable layouts, clean diagrams, and organized chapters.",
  },
  {
    icon: Headphones,
    title: "Direct WhatsApp Support",
    description: "Reach our team directly for grade or syllabus questions.",
  },
  {
    icon: Package,
    title: "Protected Packaging",
    description: "Every order is sealed and packed to arrive without creases.",
  },
];

export default function WhyUsSection() {
  return (
    <section className="py-12 md:py-16 bg-[#101329]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] tracking-[-0.01em]">
            Why Shop With Us
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="p-5 bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-xl flex items-start gap-4"
            >
              <Icon className="w-5 h-5 text-[#C8FF1F] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <h3 className="text-[#C9C6D6] font-semibold text-base leading-snug">{title}</h3>
                <p className="text-[#C9C6D6] text-sm leading-relaxed mt-1">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}