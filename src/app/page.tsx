import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ProblemSection from "@/components/ProblemSection";
import CredentialsSection from "@/components/CredentialsSection";
import ServicesSection from "@/components/ServicesSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import OfferSection from "@/components/OfferSection";
import LeadForm from "@/components/LeadForm";
import FAQSection from "@/components/FAQSection";
import LocationSection from "@/components/LocationSection";
import Footer from "@/components/Footer";
import StickyMobileCTA from "@/components/StickyMobileCTA";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ProblemSection />
        <CredentialsSection />
        <ServicesSection />
        <TestimonialsSection />
        <OfferSection />
        <LeadForm />
        <FAQSection />
        <LocationSection />
      </main>
      <Footer />
      <StickyMobileCTA />
    </>
  );
}
