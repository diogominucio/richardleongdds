"use client";

import { motion } from "framer-motion";
import { Star, Quote, Calendar } from "lucide-react";

export default function TestimonialsSection() {
  const testimonials = [
    {
      quote:
        "Dr. Leong is gentle and painless with injections. I barely felt anything.",
      source: "Healthgrades Review",
    },
    {
      quote:
        "One-stop shop for all my dental needs. No running around to specialists.",
      source: "Patient Review",
    },
    {
      quote:
        "Amazingly clean and sanitary office. Dr. Leong takes his time and explains everything.",
      source: "Healthgrades Review",
    },
    {
      quote:
        "I've been coming here for 20+ years. Wouldn't trust anyone else with my teeth.",
      source: "Long-term Patient",
    },
  ];

  const metrics = [
    { icon: Star, label: "4.5+ Rating", value: "4.5+" },
    { icon: Quote, label: "90+ Reviews", value: "90+" },
    { icon: Calendar, label: "Serving Melbourne", value: "Since 1970" },
  ];

  return (
    <section
      id="testimonials"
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
            What Our Patients Say
          </h2>
          <p className="text-lg text-[var(--text-light)] max-w-2xl mx-auto">
            Real experiences from our Melbourne community
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-[var(--bg-light)] rounded-2xl p-8 relative"
            >
              <Quote className="absolute top-6 right-6 w-10 h-10 text-[var(--light-blue)]" />
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-5 h-5 fill-[var(--gold-accent)] text-[var(--gold-accent)]"
                  />
                ))}
              </div>
              <p className="text-lg text-[var(--text-dark)] mb-4 leading-relaxed">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <p className="text-[var(--text-light)] font-medium">
                — {testimonial.source}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Trust Metrics Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-[var(--primary-blue)] rounded-2xl p-8"
        >
          <div className="grid sm:grid-cols-3 gap-8">
            {metrics.map((metric, index) => (
              <div key={index} className="text-center">
                <metric.icon className="w-8 h-8 text-[var(--gold-accent)] mx-auto mb-3" />
                <div className="text-3xl font-bold text-white mb-1">
                  {metric.value}
                </div>
                <div className="text-white/80">{metric.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
