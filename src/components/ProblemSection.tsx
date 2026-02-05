"use client";

import { motion } from "framer-motion";
import { Building2, ClipboardList, MapPin, HelpCircle } from "lucide-react";

export default function ProblemSection() {
  const problems = [
    {
      icon: Building2,
      text: "Most dentists refer you out for implants, root canals, or complex work",
    },
    {
      icon: MapPin,
      text: "You end up at 3-4 different offices, repeating your story each time",
    },
    {
      icon: ClipboardList,
      text: "Coordinating care becomes YOUR problem",
    },
    {
      icon: HelpCircle,
      text: "And somehow, you're still not sure if the work is done right",
    },
  ];

  return (
    <section className="py-16 lg:py-24 bg-[var(--bg-light)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--primary-blue)] mb-4"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          >
            Tired of Being Referred from Dentist to Dentist?
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-12">
          {problems.map((problem, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex items-start gap-4 bg-white rounded-xl p-6 shadow-md"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                <problem.icon className="w-6 h-6 text-red-500" />
              </div>
              <p className="text-[var(--text-dark)] text-lg leading-relaxed">
                {problem.text}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center"
        >
          <div className="inline-block bg-white rounded-2xl shadow-lg p-8 max-w-3xl">
            <p className="text-xl sm:text-2xl text-[var(--text-dark)] leading-relaxed">
              &ldquo;What if{" "}
              <span className="font-bold text-[var(--accent-blue)]">
                one doctor
              </span>{" "}
              could handle everything &mdash; and had more implant experience
              than most specialists will ever have?&rdquo;
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
