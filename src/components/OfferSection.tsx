"use client";

import { motion } from "framer-motion";
import { Check, ArrowRight, Clock } from "lucide-react";

export default function OfferSection() {
  const includes = [
    "Complete oral examination",
    "Full set of digital X-rays",
    "Personalized treatment plan",
    "No-pressure consultation with Dr. Leong",
  ];

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-[var(--light-blue)] via-white to-[var(--bg-light)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-[var(--primary-blue)] p-6 sm:p-8 text-center">
              <span className="inline-block bg-[var(--gold-accent)] text-[var(--primary-blue)] px-4 py-1 rounded-full text-sm font-bold mb-4">
                NEW PATIENT SPECIAL
              </span>
              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                Comprehensive Exam + Full X-Rays + Consultation
              </h2>
            </div>

            {/* Content */}
            <div className="p-8 sm:p-12">
              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-4 mb-4">
                  <span className="text-5xl sm:text-6xl font-bold text-[var(--accent-blue)]">
                    $99
                  </span>
                  <div className="text-left">
                    <span className="block text-[var(--text-light)] line-through text-lg">
                      Reg. $350
                    </span>
                    <span className="text-[var(--success-green)] font-semibold">
                      Save $251
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-lg font-semibold text-[var(--text-dark)] mb-4">
                  Includes:
                </h3>
                <ul className="space-y-3">
                  {includes.map((item, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-[var(--success-green)] flex-shrink-0" />
                      <span className="text-[var(--text-dark)]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <motion.a
                href="#contact"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2 bg-[var(--accent-blue)] hover:bg-[var(--primary-blue)] text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors shadow-lg"
              >
                Claim This Offer
                <ArrowRight className="w-5 h-5" />
              </motion.a>

              {/* Urgency */}
              <div className="mt-6 flex items-center justify-center gap-2 text-[var(--text-light)]">
                <Clock className="w-4 h-4" />
                <span className="text-sm">
                  Limited availability — We see a limited number of new patients
                  each month to ensure quality care.
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
