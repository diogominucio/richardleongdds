"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      question: "How much do dental implants cost?",
      answer:
        "Implant costs vary based on your specific needs, typically ranging from $3,000-$6,000 per implant. We offer free consultations to provide an exact quote, plus financing options to fit your budget.",
    },
    {
      question: "Do you accept my insurance?",
      answer:
        "We work with most major dental insurance plans. Our team will verify your benefits before treatment and maximize your coverage. We also offer payment plans for out-of-pocket expenses.",
    },
    {
      question: "I'm nervous about dental work. Do you offer sedation?",
      answer:
        "Absolutely. We offer multiple sedation options to ensure your comfort, from mild relaxation to deeper sedation for anxious patients. Dr. Leong is known for his gentle, painless approach.",
    },
    {
      question: "How long do dental implants last?",
      answer:
        "With proper care, dental implants can last a lifetime. They're the most durable tooth replacement option available, and Dr. Leong has patients with implants still functioning perfectly after 30+ years.",
    },
    {
      question: "What if I have a dental emergency?",
      answer:
        "We offer 24-hour emergency care. Call our main number anytime — if it's after hours, you'll receive instructions to reach Dr. Leong directly for urgent situations.",
    },
  ];

  return (
    <section id="faq" className="py-16 lg:py-24 bg-[var(--bg-light)]">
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
            Common Questions
          </h2>
          <p className="text-lg text-[var(--text-light)] max-w-2xl mx-auto">
            Get answers to frequently asked questions about our services
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="mb-4"
            >
              <button
                onClick={() =>
                  setOpenIndex(openIndex === index ? null : index)
                }
                className="w-full flex items-center justify-between bg-white rounded-xl p-6 text-left shadow-md hover:shadow-lg transition-shadow"
                aria-expanded={openIndex === index}
              >
                <span className="text-lg font-semibold text-[var(--primary-blue)] pr-4">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[var(--accent-blue)] flex-shrink-0 transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-white rounded-b-xl px-6 pb-6 -mt-2 pt-4 border-t border-gray-100">
                      <p className="text-[var(--text-dark)] leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
