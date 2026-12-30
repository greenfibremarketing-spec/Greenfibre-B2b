import { SITE_KEYWORDS, SITE_TITLE_TEMPLATE } from "@/lib/seo-config";
import "./globals.css";
import Link from "next/link";
import Script from "next/script";
import { Plus_Jakarta_Sans } from "next/font/google";
import { QuoteProvider } from "@/components/Quote";
import { AuthProvider } from "@/components/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FloatingWhatsAppQuote } from "@/components/WhatsAppQuoteButton";
import ScrollRevealInit from "@/components/ScrollRevealInit";

import JsonLd from "@/components/JsonLd";

const corporateFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-corporate",
  display: "swap"
});

const organizationAndWebsiteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "LocalBusiness"],
      "@id": "https://trade.greenfibre.org/#organization",
      "name": "Green Fibre",
      "legalName": "Charvik Moulds and Products Private Limited",
      "url": "https://trade.greenfibre.org",
      "logo": "https://trade.greenfibre.org/images/logo.png",
      "image": "https://trade.greenfibre.org/images/hero.jpg",
      "telephone": "+919217328777",
      "email": "greenfibre.marketing@gmail.com",
      "priceRange": "₹₹",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Udyog Kendra 2",
        "addressLocality": "Greater Noida",
        "addressRegion": "Uttar Pradesh",
        "postalCode": "201306",
        "addressCountry": "IN"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 28.4701,
        "longitude": 77.5033
      },
      "areaServed": { "@type": "Country", "name": "India" },
      "knowsAbout": [
        "wholesale kitchenware", "eco-friendly tableware", "rice husk composite products",
        "bulk tableware supplier", "sustainable drinkware", "corporate gifting",
        "BPA-free food containers", "eco lunch boxes", "laser engraved gifts"
      ],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Green Fibre B2B Wholesale Catalog",
        "itemListElement": [
          { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Wholesale Kitchenware & Tableware" } },
          { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Eco-Friendly Drinkware" } },
          { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Corporate Gift Sets & Hampers" } },
          { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Custom Branded Water Bottles" } }
        ]
      },
      "contactPoint": [
        {
          "@type": "ContactPoint",
          "telephone": "+919217328777",
          "contactType": "sales",
          "areaServed": "IN",
          "availableLanguage": ["en", "hi"]
        }
      ],
      "sameAs": [
        "https://www.linkedin.com/company/green-fibre",
        "https://www.instagram.com/greenfibre.in"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://trade.greenfibre.org/#website",
      "url": "https://trade.greenfibre.org",
      "name": "Green Fibre B2B",
      "description": "Sustainable Tableware & Corporate Gifting Direct from Manufacturer",
      "publisher": {
        "@id": "https://trade.greenfibre.org/#organization"
      }
    }
  ]
};


export const metadata = {
  metadataBase: new URL("https://trade.greenfibre.org"),
  title: {
    default: "Green Fibre B2B | Sustainable Tableware & Corporate Gifting",
    template: SITE_TITLE_TEMPLATE
  },
  description:
    "Direct manufacturer of eco-friendly tableware, coffee drinkware, lunchboxes, and corporate gift sets made from upcycled agricultural rice-husk composite.",
  keywords: SITE_KEYWORDS,
  authors: [{ name: "Green Fibre", url: "https://trade.greenfibre.org" }],
  creator: "Green Fibre",
  publisher: "Green Fibre - Charvik Moulds and Product Private Limited",
  icons: {
    icon: [
      { url: "/images/logo.png", type: "image/png" }
    ],
    apple: [
      { url: "/images/logo.png", type: "image/png" }
    ]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  alternates: {
    languages: {
      "en-IN": "https://trade.greenfibre.org",
      "x-default": "https://trade.greenfibre.org"
    }
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || "google6f4fda1812e3eef1"
  },
  category: "B2B Wholesale",
  openGraph: {
    type: "website",
    url: "https://trade.greenfibre.org",
    siteName: "Green Fibre B2B",
    locale: "en_IN",
    title: "Green Fibre B2B | Sustainable Tableware & Corporate Gifting",
    description: "Everyday durable tableware and gift sets made from upcycled rice-husk crop stubble. Custom laser branding and Pan-India delivery.",
    images: [
      {
        url: "/images/hero.jpg",
        width: 1200,
        height: 630,
        alt: "Green Fibre B2B - Sustainable Tableware & Corporate Gifting"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Green Fibre B2B | Sustainable Tableware & Corporate Gifting",
    description: "Direct manufacturer of eco-friendly tableware, drinkware, and corporate gift sets from upcycled rice-husk composite.",
    images: ["/images/hero.jpg"]
  },
  other: {
    "theme-color": "#15803d"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={corporateFont.variable}>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://api.greenfibre.org" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.greenfibre.org" />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-J9GF4NBD8N"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-J9GF4NBD8N');
          `}
        </Script>
      </head>
      <body className="bg-[#F5EDDC] text-[#23452F] font-sans antialiased min-h-screen flex flex-col">
        <JsonLd data={organizationAndWebsiteSchema} />
        <ScrollRevealInit />
        <AuthProvider>
          <QuoteProvider>
            {/* Executive B2B Navigation Header */}
            <Navbar />

            <main className="flex-1">{children}</main>

            {/* Global Footer */}
            <Footer />

            {/* Global Floating WhatsApp Request Quote Trigger (Desktop & Mobile) */}
            <FloatingWhatsAppQuote />
          </QuoteProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
