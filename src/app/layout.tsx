import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dental Implants Melbourne FL | Dr. Richard Leong DDS - 50+ Years Experience",
  description: "Melbourne's most experienced implant dentist. Dr. Richard Leong has 50+ years placing dental implants. Free consultations. Call (321) 259-1553.",
  keywords: "dental implants Melbourne FL, dentist Melbourne Florida, dentures Melbourne FL, emergency dentist Melbourne, Dr Richard Leong DDS",
  authors: [{ name: "Dr. Richard W. Leong Jr., DDS, PA" }],
  openGraph: {
    title: "Dental Implants Melbourne FL | Dr. Richard Leong DDS",
    description: "Melbourne's most experienced implant dentist with 50+ years placing dental implants. Free consultations available.",
    url: "https://richardleongdds.com",
    siteName: "Dr. Richard Leong DDS",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Dr. Richard Leong DDS - Melbourne's Most Experienced Implant Dentist",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dental Implants Melbourne FL | Dr. Richard Leong DDS",
    description: "Melbourne's most experienced implant dentist with 50+ years placing dental implants.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
  },
  alternates: {
    canonical: "https://richardleongdds.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#1a365d" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Dentist",
              name: "Dr. Richard W. Leong Jr., DDS, PA",
              description: "Melbourne's most experienced implant dentist with over 50 years of experience placing dental implants.",
              url: "https://richardleongdds.com",
              telephone: "+1-321-259-1553",
              address: {
                "@type": "PostalAddress",
                streetAddress: "400 S Babcock St",
                addressLocality: "Melbourne",
                addressRegion: "FL",
                postalCode: "32901",
                addressCountry: "US",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: 28.0836,
                longitude: -80.6081,
              },
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"],
                  opens: "08:00",
                  closes: "17:00",
                },
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: "Friday",
                  opens: "08:00",
                  closes: "12:00",
                },
              ],
              priceRange: "$$",
              image: "https://richardleongdds.com/og-image.jpg",
              sameAs: [],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Dental Services",
                itemListElement: [
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Dental Implants",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Dentures",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Emergency Dental Care",
                    },
                  },
                ],
              },
            }),
          }}
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
