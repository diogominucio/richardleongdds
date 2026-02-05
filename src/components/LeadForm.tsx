"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Phone, Mail, Lock, CheckCircle, Loader2 } from "lucide-react";

const formSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z
    .string()
    .min(10, "Please enter a valid phone number")
    .regex(
      /^[\d\s\-\(\)]+$/,
      "Please enter a valid phone number"
    ),
  email: z.string().email("Please enter a valid email address"),
  serviceInterest: z.string().min(1, "Please select a service"),
  preferredContact: z.enum(["phone", "email", "either"]),
  bestTime: z.string().optional(),
  message: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function LeadForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      preferredContact: "either",
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);

    // Log form data for demo purposes
    console.log("Form submitted:", data);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // In production, you would send this to:
    // - Formspree: fetch('https://formspree.io/f/YOUR_FORM_ID', { method: 'POST', body: JSON.stringify(data) })
    // - EmailJS: emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', data)
    // - Custom webhook: fetch('/api/leads', { method: 'POST', body: JSON.stringify(data) })
    // - CRM webhook (HubSpot, GoHighLevel, etc.)

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const serviceOptions = [
    { value: "", label: "Select a service" },
    { value: "dental-implants", label: "Dental Implants" },
    { value: "dentures", label: "Dentures" },
    { value: "emergency", label: "Emergency/Pain" },
    { value: "general", label: "General Dentistry" },
    { value: "crowns-bridges", label: "Crowns/Bridges" },
    { value: "other", label: "Other/Not Sure" },
  ];

  const timeOptions = [
    { value: "", label: "No preference" },
    { value: "morning", label: "Morning (8am-12pm)" },
    { value: "afternoon", label: "Afternoon (12pm-3pm)" },
    { value: "evening", label: "Late Afternoon (3pm-5pm)" },
  ];

  if (isSubmitted) {
    return (
      <section id="contact" className="py-16 lg:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[var(--light-blue)] rounded-2xl p-8 sm:p-12 text-center"
          >
            <CheckCircle className="w-16 h-16 text-[var(--success-green)] mx-auto mb-6" />
            <h2
              className="text-3xl font-bold text-[var(--primary-blue)] mb-4"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Thank You!
            </h2>
            <p className="text-lg text-[var(--text-dark)] mb-6">
              Your appointment request has been received. Our team will contact
              you within 1 business day to confirm your appointment.
            </p>
            <p className="text-[var(--text-light)]">
              Need immediate assistance? Call us at{" "}
              <a
                href="tel:+13212591553"
                className="text-[var(--accent-blue)] font-semibold hover:underline"
              >
                (321) 259-1553
              </a>
            </p>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="py-16 lg:py-24 bg-white">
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
            Request Your Appointment
          </h2>
          <p className="text-lg text-[var(--text-light)] max-w-2xl mx-auto">
            Fill out the form below and we&apos;ll contact you to schedule your visit
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            onSubmit={handleSubmit(onSubmit)}
            className="bg-[var(--bg-light)] rounded-2xl p-8 sm:p-10 shadow-lg"
          >
            <div className="grid sm:grid-cols-2 gap-6 mb-6">
              {/* First Name */}
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-[var(--text-dark)] mb-2"
                >
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="firstName"
                  {...register("firstName")}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    errors.firstName
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[var(--accent-blue)]"
                  } focus:ring-2 focus:border-transparent transition-all`}
                  placeholder="John"
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-[var(--text-dark)] mb-2"
                >
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="lastName"
                  {...register("lastName")}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    errors.lastName
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[var(--accent-blue)]"
                  } focus:ring-2 focus:border-transparent transition-all`}
                  placeholder="Smith"
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 mb-6">
              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-[var(--text-dark)] mb-2"
                >
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  {...register("phone")}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    errors.phone
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[var(--accent-blue)]"
                  } focus:ring-2 focus:border-transparent transition-all`}
                  placeholder="(321) 555-0123"
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-[var(--text-dark)] mb-2"
                >
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  {...register("email")}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    errors.email
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[var(--accent-blue)]"
                  } focus:ring-2 focus:border-transparent transition-all`}
                  placeholder="john@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            {/* Service Interest */}
            <div className="mb-6">
              <label
                htmlFor="serviceInterest"
                className="block text-sm font-medium text-[var(--text-dark)] mb-2"
              >
                Service Interest <span className="text-red-500">*</span>
              </label>
              <select
                id="serviceInterest"
                {...register("serviceInterest")}
                className={`w-full px-4 py-3 rounded-lg border ${
                  errors.serviceInterest
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-[var(--accent-blue)]"
                } focus:ring-2 focus:border-transparent transition-all bg-white`}
              >
                {serviceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.serviceInterest && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.serviceInterest.message}
                </p>
              )}
            </div>

            {/* Preferred Contact Method */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-[var(--text-dark)] mb-2">
                Preferred Contact Method <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-4">
                {[
                  { value: "phone", label: "Phone" },
                  { value: "email", label: "Email" },
                  { value: "either", label: "Either" },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="radio"
                      value={option.value}
                      {...register("preferredContact")}
                      className="w-4 h-4 text-[var(--accent-blue)] focus:ring-[var(--accent-blue)]"
                    />
                    <span className="text-[var(--text-dark)]">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Best Time to Call */}
            <div className="mb-6">
              <label
                htmlFor="bestTime"
                className="block text-sm font-medium text-[var(--text-dark)] mb-2"
              >
                Best Time to Call (optional)
              </label>
              <select
                id="bestTime"
                {...register("bestTime")}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--accent-blue)] focus:border-transparent transition-all bg-white"
              >
                {timeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Message */}
            <div className="mb-8">
              <label
                htmlFor="message"
                className="block text-sm font-medium text-[var(--text-dark)] mb-2"
              >
                Message (optional)
              </label>
              <textarea
                id="message"
                {...register("message")}
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--accent-blue)] focus:border-transparent transition-all resize-none"
                placeholder="Tell us more about your dental needs or any questions you have..."
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[var(--accent-blue)] hover:bg-[var(--primary-blue)] disabled:bg-gray-400 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Request My Appointment"
              )}
            </button>

            {/* Trust Signals */}
            <div className="mt-6 space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 text-[var(--text-light)]">
                <Lock className="w-4 h-4" />
                <span className="text-sm">
                  Your information is secure and will never be shared.
                </span>
              </div>
              <div className="flex items-center justify-center gap-2 text-[var(--text-light)]">
                <Phone className="w-4 h-4" />
                <span className="text-sm">
                  Prefer to call?{" "}
                  <a
                    href="tel:+13212591553"
                    className="text-[var(--accent-blue)] font-semibold hover:underline"
                  >
                    (321) 259-1553
                  </a>{" "}
                  — We answer live during business hours.
                </span>
              </div>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
