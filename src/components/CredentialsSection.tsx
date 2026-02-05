"use client";

import { motion } from "framer-motion";
import { Award, Stethoscope, GraduationCap, Medal, Globe } from "lucide-react";

export default function CredentialsSection() {
  const stats = [
    {
      icon: Award,
      number: "55+",
      label: "Years Practicing Dentistry",
      detail: "Since 1970 — serving multiple generations of Melbourne families",
    },
    {
      icon: Stethoscope,
      number: "50+",
      label: "Years Placing Implants",
      detail:
        "One of the first dentists in Florida to offer implant surgery (1975)",
    },
    {
      icon: GraduationCap,
      number: "43+",
      label: "Years Teaching Implants",
      detail:
        "Training other dentists since 1982 — true master-level expertise",
    },
  ];

  const designations = [
    { title: "Master", org: "American Academy of Implant Prosthodontics" },
    { title: "Master", org: "Academy of General Dentistry" },
    { title: "Fellow", org: "American Academy of Implant Dentistry" },
    { title: "Diplomate", org: "International Congress of Oral Implantology" },
  ];

  return (
    <section
      id="credentials"
      className="py-16 lg:py-24 bg-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--primary-blue)] mb-4"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          >
            Why Melbourne Trusts Dr. Leong
          </h2>
          <p className="text-lg text-[var(--text-light)] max-w-2xl mx-auto">
            Unmatched experience and credentials in implant dentistry
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center bg-gradient-to-br from-[var(--light-blue)] to-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--accent-blue)] text-white mb-6">
                <stat.icon className="w-8 h-8" />
              </div>
              <div
                className="text-5xl lg:text-6xl font-bold text-[var(--primary-blue)] mb-2"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                {stat.number}
              </div>
              <div className="text-xl font-semibold text-[var(--text-dark)] mb-3">
                {stat.label}
              </div>
              <p className="text-[var(--text-light)]">{stat.detail}</p>
            </motion.div>
          ))}
        </div>

        {/* Professional Designations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-[var(--primary-blue)] rounded-2xl p-8 lg:p-12"
        >
          <h3
            className="text-2xl font-bold text-white text-center mb-8"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          >
            Professional Designations & Achievements
          </h3>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {designations.map((designation, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur rounded-xl p-5 text-center"
              >
                <Medal className="w-8 h-8 text-[var(--gold-accent)] mx-auto mb-3" />
                <div className="text-[var(--gold-accent)] font-bold text-lg mb-1">
                  {designation.title}
                </div>
                <div className="text-white/90 text-sm">{designation.org}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 text-white/90">
            <Globe className="w-5 h-5" />
            <span>
              International lecturer on implants, TMJ & neuromuscular occlusion
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
