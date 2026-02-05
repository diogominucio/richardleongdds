"use client";

import { motion } from "framer-motion";
import { MapPin, Phone, Clock, Car } from "lucide-react";

export default function LocationSection() {
  const hours = [
    { days: "Monday - Thursday", time: "8:00 AM - 5:00 PM" },
    { days: "Friday", time: "8:00 AM - 12:00 PM" },
    { days: "Emergency", time: "24/7 by phone" },
  ];

  return (
    <section id="location" className="py-16 lg:py-24 bg-white">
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
            Visit Our Melbourne Office
          </h2>
          <p className="text-lg text-[var(--text-light)] max-w-2xl mx-auto">
            Conveniently located in downtown Melbourne
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="bg-[var(--bg-light)] rounded-2xl p-8 h-full">
              {/* Address */}
              <div className="flex items-start gap-4 mb-8">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--accent-blue)] flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--primary-blue)] mb-1">
                    Address
                  </h3>
                  <p className="text-[var(--text-dark)]">
                    400 S Babcock St
                    <br />
                    Melbourne, FL 32901
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4 mb-8">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--accent-blue)] flex items-center justify-center">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--primary-blue)] mb-1">
                    Phone
                  </h3>
                  <a
                    href="tel:+13212591553"
                    className="text-[var(--accent-blue)] font-semibold text-lg hover:underline"
                  >
                    (321) 259-1553
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-4 mb-8">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--accent-blue)] flex items-center justify-center">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--primary-blue)] mb-2">
                    Office Hours
                  </h3>
                  <div className="space-y-1">
                    {hours.map((hour, index) => (
                      <div
                        key={index}
                        className="flex justify-between gap-4 text-[var(--text-dark)]"
                      >
                        <span>{hour.days}</span>
                        <span className="font-medium">{hour.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Directions */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--accent-blue)] flex items-center justify-center">
                  <Car className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--primary-blue)] mb-1">
                    Directions
                  </h3>
                  <p className="text-[var(--text-dark)]">
                    Located in downtown Melbourne, just south of New Haven Ave.
                    Free parking available.
                  </p>
                </div>
              </div>

              {/* CTA */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <a
                  href="https://www.google.com/maps/dir/?api=1&destination=400+S+Babcock+St+Melbourne+FL+32901"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center bg-[var(--accent-blue)] hover:bg-[var(--primary-blue)] text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Get Directions
                </a>
                <a
                  href="tel:+13212591553"
                  className="inline-flex items-center justify-center bg-white hover:bg-gray-50 text-[var(--primary-blue)] px-6 py-3 rounded-lg font-semibold transition-colors border-2 border-[var(--primary-blue)]"
                >
                  Call Now
                </a>
              </div>
            </div>
          </motion.div>

          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="h-[400px] lg:h-full min-h-[400px]"
          >
            <div className="w-full h-full rounded-2xl overflow-hidden shadow-lg">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3521.1234567890123!2d-80.6081!3d28.0836!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88de11ed2b38fc8d%3A0x8c1234567890abcd!2s400%20S%20Babcock%20St%2C%20Melbourne%2C%20FL%2032901!5e0!3m2!1sen!2sus!4v1234567890123"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Dr. Richard Leong DDS Office Location"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
