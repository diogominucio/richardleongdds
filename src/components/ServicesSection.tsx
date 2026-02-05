"use client";

import { motion } from "framer-motion";
import {
  CircleDot,
  SmilePlus,
  Crown,
  AlertCircle,
  Activity,
  Brain,
} from "lucide-react";

export default function ServicesSection() {
  const services = [
    {
      icon: CircleDot,
      title: "Dental Implants",
      features: [
        "Single tooth, multiple teeth, or full-arch (All-on-4)",
        "Standard and mini implants available",
      ],
      cta: "Replace missing teeth permanently",
    },
    {
      icon: SmilePlus,
      title: "Dentures & Partials",
      features: [
        "Full dentures, partial dentures",
        "Implant-supported dentures for maximum stability",
      ],
      cta: "Eat, smile, and speak with confidence",
    },
    {
      icon: Crown,
      title: "Crowns & Bridges",
      features: ["Same-day options available", "Natural-looking restorations"],
      cta: "Restore damaged or missing teeth",
    },
    {
      icon: AlertCircle,
      title: "Emergency Dental Care",
      features: [
        "24-hour emergency availability",
        "Same-day appointments for pain",
      ],
      cta: "Don't suffer — we're here when you need us",
    },
    {
      icon: Activity,
      title: "Root Canals & Oral Surgery",
      features: [
        "Gentle, experienced approach",
        "Sedation options available",
      ],
      cta: "Save your natural teeth whenever possible",
    },
    {
      icon: Brain,
      title: "TMJ & Bite Problems",
      features: [
        "Neuromuscular dentistry expertise",
        "Chronic pain solutions",
      ],
      cta: "End jaw pain and headaches",
    },
  ];

  return (
    <section id="services" className="py-16 lg:py-24 bg-[var(--bg-light)]">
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
            Complete Dental Care — No Referrals Needed
          </h2>
          <p className="text-lg text-[var(--text-light)] max-w-2xl mx-auto">
            Everything you need under one roof, from one trusted doctor
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 group"
            >
              <div className="w-14 h-14 rounded-xl bg-[var(--light-blue)] flex items-center justify-center mb-6 group-hover:bg-[var(--accent-blue)] transition-colors">
                <service.icon className="w-7 h-7 text-[var(--accent-blue)] group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-[var(--primary-blue)] mb-4">
                {service.title}
              </h3>
              <ul className="space-y-2 mb-6">
                {service.features.map((feature, fIndex) => (
                  <li
                    key={fIndex}
                    className="text-[var(--text-light)] flex items-start gap-2"
                  >
                    <span className="text-[var(--accent-blue)] mt-1">•</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <p className="text-[var(--success-green)] font-medium italic">
                &ldquo;{service.cta}&rdquo;
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center mt-12"
        >
          <p className="text-lg text-[var(--text-dark)] mb-6">
            Not sure what you need? We&apos;ll evaluate and explain your options
            — no pressure.
          </p>
          <a
            href="#contact"
            className="inline-flex items-center justify-center bg-[var(--accent-blue)] hover:bg-[var(--primary-blue)] text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
          >
            Schedule Your Consultation
          </a>
        </motion.div>
      </div>
    </section>
  );
}
