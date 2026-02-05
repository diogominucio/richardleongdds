"use client";

import { Phone, MapPin, Clock } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[var(--primary-blue)] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3
              className="text-2xl font-bold mb-4"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Dr. Richard W. Leong Jr.
            </h3>
            <p className="text-white/80 mb-4">DDS, PA</p>
            <p className="text-white/70 text-sm leading-relaxed">
              Melbourne&apos;s most experienced implant dentist, serving the
              Space Coast community for over 55 years.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Contact</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-[var(--gold-accent)] flex-shrink-0" />
                <span className="text-white/80">
                  400 S Babcock St, Melbourne, FL 32901
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[var(--gold-accent)] flex-shrink-0" />
                <a
                  href="tel:+13212591553"
                  className="text-white/80 hover:text-white transition-colors"
                >
                  (321) 259-1553
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[var(--gold-accent)] flex-shrink-0 mt-0.5" />
                <div className="text-white/80 text-sm">
                  <p>Mon-Thu: 8am-5pm</p>
                  <p>Fri: 8am-12pm</p>
                  <p>Emergency: 24/7</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <nav className="space-y-2">
              <a
                href="#services"
                className="block text-white/80 hover:text-white transition-colors"
              >
                Services
              </a>
              <a
                href="#credentials"
                className="block text-white/80 hover:text-white transition-colors"
              >
                About Dr. Leong
              </a>
              <a
                href="#testimonials"
                className="block text-white/80 hover:text-white transition-colors"
              >
                Patient Reviews
              </a>
              <a
                href="#contact"
                className="block text-white/80 hover:text-white transition-colors"
              >
                Request Appointment
              </a>
              <a
                href="#faq"
                className="block text-white/80 hover:text-white transition-colors"
              >
                FAQ
              </a>
            </nav>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/20 pt-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-white/60 text-sm">
              &copy; {currentYear} Dr. Richard W. Leong Jr., DDS, PA. All Rights
              Reserved.
            </p>
            <div className="flex items-center gap-6">
              <a
                href="/privacy"
                className="text-white/60 hover:text-white text-sm transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="/accessibility"
                className="text-white/60 hover:text-white text-sm transition-colors"
              >
                Accessibility
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
