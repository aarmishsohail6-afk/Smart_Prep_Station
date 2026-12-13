import Link from "next/link";
import { Home, Search, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#161A35] flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        {/* 404 Number */}
        <div className="relative mb-8">
          <h1 className="text-[120px] md:text-[160px] font-bold text-[#1D2244] leading-none select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 bg-[#C8FF1F]/10 rounded-full flex items-center justify-center border-2 border-[#C8FF1F]/30">
              <Search className="w-8 h-8 text-[#C8FF1F]" />
            </div>
          </div>
        </div>

        {/* Message */}
        <h2 className="text-2xl md:text-3xl font-bold text-[#C9C6D6] mb-3">
          Page Not Found
        </h2>
        <p className="text-[#C9C6D6] text-base mb-8 max-w-md mx-auto">
          Oops! The page you are looking for doesn&apos;t exist or has been moved.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3 px-6 rounded-full text-sm transition-all hover:shadow-sps-glow"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/products"
            className="flex items-center gap-2 border border-[rgba(201,198,214,0.14)] hover:border-[#C8FF1F]/50 text-[#C9C6D6] hover:text-[#C9C6D6] font-medium py-3 px-6 rounded-full text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}

