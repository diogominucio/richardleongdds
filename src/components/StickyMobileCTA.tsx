"use client";

import { Phone, Calendar } from "lucide-react";

export default function StickyMobileCTA() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-lg md:hidden safe-area-inset-bottom">
      <div className="grid grid-cols-2 divide-x divide-gray-200">
        <a
          href="tel:+13212591553"
          className="flex items-center justify-center gap-2 py-4 text-[var(--primary-blue)] font-semibold hover:bg-gray-50 transition-colors"
        >
          <Phone className="w-5 h-5" />
          <span>Call Now</span>
        </a>
        <a
          href="#contact"
          className="flex items-center justify-center gap-2 py-4 bg-[var(--accent-blue)] text-white font-semibold hover:bg-[var(--primary-blue)] transition-colors"
        >
          <Calendar className="w-5 h-5" />
          <span>Book Online</span>
        </a>
      </div>
    </div>
  );
}
