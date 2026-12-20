"use client";

import { useState, useEffect, useCallback } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Hira Siddiqui",
    location: "Karachi",
    rating: 5,
    text: "These AKU-EB past papers are exactly what I needed. The answers are detailed and helped me understand the marking scheme properly.",
    product: "AKU-EB Past Papers — Physics IX",
  },
  {
    name: "Hamza Tariq",
    location: "Lahore",
    rating: 5,
    text: "The notes cover every SLO in the syllabus cleanly. Revising for my board exams became far more structured and manageable.",
    product: "Complete SLO Notes — Chemistry",
  },
  {
    name: "Ayesha Nadeem",
    location: "Islamabad",
    rating: 5,
    text: "Helpful support on WhatsApp and very clear print quality. The topics are organized so I can review before tests quickly.",
    product: "AKU-EB Biology Study Pack",
  },
  {
    name: "Bilal Sheikh",
    location: "Faisalabad",
    rating: 4,
    text: "Good value for exam revision. The SLO breakdown in the guide saved me hours when practicing past paper questions.",
    product: "Mathematics IX SLO Guide",
  },
];

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % TESTIMONIALS.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  }, []);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [isHovered, next]);

  const testimonial = TESTIMONIALS[current];

  return (
    <section className="py-12 md:py-16 bg-[#f3ede3]">
      <div className="max-w-3xl mx-auto px-4 md:px-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-[#2a2521] tracking-[-0.01em]">
            What Students Say
          </h2>
        </div>

        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="bg-[#2a2521] text-[#fbf8f1] rounded-xl p-6 sm:p-8 md:p-10"
        >
          <div className="flex items-center gap-1 mb-4 justify-center" aria-label={`${testimonial.rating} out of 5 stars`}>
            {Array.from({ length: testimonial.rating }).map((_, i) => (
              <Star key={i} className="w-4 h-4 text-[#fbf8f1] fill-current" strokeWidth={1.5} />
            ))}
          </div>

          <p className="text-[#fbf8f1] leading-relaxed mb-5 text-center text-base md:text-lg font-medium" style={{ textWrap: "pretty" }}>
            &ldquo;{testimonial.text}&rdquo;
          </p>

          <p className="text-[#fbf8f1] text-xs mb-6 text-center">
            Purchased: <span className="text-[#fbf8f1] font-semibold">{testimonial.product}</span>
          </p>

          <div className="flex items-center justify-between pt-5 border-t border-[rgba(42, 37, 33, 0.12)] gap-4">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous review"
              className="w-9 h-9 bg-[#f3ede3] hover:bg-[#ebe3d6] rounded-lg flex items-center justify-center text-[#2a2521] hover:text-[#9c4a2f] transition-colors shrink-0"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <div className="text-center">
              <p className="text-[#fbf8f1] text-sm font-semibold">{testimonial.name}</p>
              <p className="text-[#fbf8f1] text-xs">{testimonial.location}</p>
            </div>

            <button
              type="button"
              onClick={next}
              aria-label="Next review"
              className="w-9 h-9 bg-[#f3ede3] hover:bg-[#ebe3d6] rounded-lg flex items-center justify-center text-[#2a2521] hover:text-[#9c4a2f] transition-colors shrink-0"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="flex justify-center gap-2 mt-5">
          {TESTIMONIALS.map((item, i) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`View review by ${item.name}`}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                i === current ? "w-6 bg-[#9c4a2f]" : "w-2 bg-[#ebe3d6] hover:bg-[#e2d8c8]"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}