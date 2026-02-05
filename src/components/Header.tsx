"use client";

import { useState, useEffect } from "react";
import { Phone, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "#services", label: "Services" },
    { href: "#credentials", label: "About Dr. Leong" },
    { href: "#testimonials", label: "Reviews" },
    { href: "#faq", label: "FAQ" },
    { href: "#location", label: "Location" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white shadow-lg py-2"
          : "bg-white/95 backdrop-blur-sm py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="#" className="flex-shrink-0">
            <div className="flex flex-col">
              <span
                className="text-xl sm:text-2xl font-bold text-[var(--primary-blue)]"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                Dr. Richard Leong
              </span>
              <span className="text-xs sm:text-sm text-[var(--text-light)] tracking-wide">
                DDS, PA - Melbourne, FL
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[var(--text-dark)] hover:text-[var(--accent-blue)] transition-colors font-medium"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href="tel:+13212591553"
              className="flex items-center gap-2 text-[var(--primary-blue)] hover:text-[var(--accent-blue)] transition-colors font-semibold"
            >
              <Phone className="w-5 h-5" />
              <span>(321) 259-1553</span>
            </a>
            <a
              href="#contact"
              className="bg-[var(--accent-blue)] hover:bg-[var(--primary-blue)] text-white px-6 py-2.5 rounded-lg font-semibold transition-colors"
            >
              Book Online
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-[var(--primary-blue)]"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden"
            >
              <div className="py-4 space-y-4">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-[var(--text-dark)] hover:text-[var(--accent-blue)] transition-colors font-medium py-2"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="pt-4 border-t border-gray-200 space-y-3">
                  <a
                    href="tel:+13212591553"
                    className="flex items-center gap-2 text-[var(--primary-blue)] font-semibold"
                  >
                    <Phone className="w-5 h-5" />
                    <span>(321) 259-1553</span>
                  </a>
                  <a
                    href="#contact"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-center bg-[var(--accent-blue)] hover:bg-[var(--primary-blue)] text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Book Online
                  </a>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
