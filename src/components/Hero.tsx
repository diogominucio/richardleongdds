"use client";

import { motion } from "framer-motion";
import { Phone, Calendar, CheckCircle } from "lucide-react";

export default function Hero() {
  const trustPoints = [
    "55+ Years Experience",
    "50+ Years Implant Surgery",
    "24-Hour Emergency Care",
    "All Services Under One Roof",
  ];

  return (
    <section className="relative min-h-[90vh] flex items-center pt-20 bg-gradient-to-br from-[var(--light-blue)] via-white to-[var(--bg-light)]">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%231a365d' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[var(--primary-blue)] leading-tight mb-6"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Melbourne&apos;s Most Experienced Implant Dentist
            </h1>
            <p className="text-xl sm:text-2xl text-[var(--text-dark)] mb-8 leading-relaxed">
              Dr. Richard Leong has placed dental implants for over{" "}
              <span className="font-bold text-[var(--accent-blue)]">
                50 years
              </span>{" "}
              &mdash; and taught other dentists how to do it for 43 of them.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <motion.a
                href="#contact"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 bg-[var(--accent-blue)] hover:bg-[var(--primary-blue)] text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors shadow-lg shadow-blue-500/25"
              >
                <Calendar className="w-5 h-5" />
                Schedule Free Consultation
              </motion.a>
              <motion.a
                href="tel:+13212591553"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-[var(--primary-blue)] px-8 py-4 rounded-lg font-semibold text-lg transition-colors border-2 border-[var(--primary-blue)]"
              >
                <Phone className="w-5 h-5" />
                Call (321) 259-1553
              </motion.a>
            </div>
          </motion.div>

          {/* Image Placeholder */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-[var(--primary-blue)] to-[var(--accent-blue)]">
              {/* Placeholder for dental office image */}
              <div className="absolute inset-0 flex items-center justify-center text-white/80">
                <div className="text-center p-8">
                  <div className="text-6xl mb-4">🦷</div>
                  <p className="text-lg font-medium">
                    Professional Dental Office Image
                  </p>
                  <p className="text-sm opacity-75 mt-2">
                    Recommended: 800x600px minimum
                  </p>
                </div>
              </div>
            </div>
            {/* Floating Badge */}
            <div className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-xl p-4 border-l-4 border-[var(--gold-accent)]">
              <p className="text-sm font-semibold text-[var(--text-dark)]">
                Serving Melbourne
              </p>
              <p className="text-2xl font-bold text-[var(--primary-blue)]">
                Since 1970
              </p>
            </div>
          </motion.div>
        </div>

        {/* Trust Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 lg:mt-16"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {trustPoints.map((point, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 justify-center lg:justify-start"
                >
                  <CheckCircle className="w-6 h-6 text-[var(--success-green)] flex-shrink-0" />
                  <span className="text-[var(--text-dark)] font-medium text-sm sm:text-base">
                    {point}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
