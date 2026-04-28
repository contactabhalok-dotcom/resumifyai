import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: {
    default: "Resumify AI | Voice Resume Builder — Free ATS-Friendly Resume in 30 Seconds",
    template: "%s | Resumify AI",
  },
  description: "India's #1 AI-powered voice resume builder. Speak in Hindi, English, or Hinglish and get a professional, ATS-optimized resume instantly. Free to start. No templates needed.",
  keywords: [
    "free resume builder India",
    "voice resume maker",
    "ATS resume generator",
    "AI resume builder",
    "resume creator Hindi",
    "voice to resume",
    "best resume builder India 2024",
    "ATS friendly resume",
    "resume builder for freshers",
    "resume kaise banaye",
    "Hindi resume builder",
    "Hinglish AI assistant",
    "professional resume builder free",
    "job resume maker India",
  ],
  authors: [{ name: "Resumify AI Team" }],
  creator: "Resumify AI",
  publisher: "Resumify AI",
  applicationName: "Resumify AI",
  category: "Career Tools",
  metadataBase: new URL("https://resumify.ai"),
  alternates: {
    canonical: "/",
    languages: {
      "en-IN": "/",
      "hi-IN": "/",
    },
  },
  openGraph: {
    title: "Resumify AI | Create Professional Resumes with Your Voice",
    description: "Build an ATS-friendly resume in 30 seconds just by speaking. Free for freshers. Supports Hindi, English & Hinglish.",
    url: "https://resumify.ai",
    siteName: "Resumify AI",
    images: [
      {
        url: "https://resumify.ai/og-image.png",
        width: 1200,
        height: 630,
        alt: "Resumify AI — Voice Resume Builder",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resumify AI | Voice-Powered Resume Builder for India",
    description: "Speak in Hindi or English. Get a professional ATS resume in 30 seconds. Free!",
    images: ["https://resumify.ai/og-image.png"],
    creator: "@resumifyai",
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
    google: "your-google-site-verification-code",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://resumify.ai/#webapp",
      name: "Resumify AI",
      url: "https://resumify.ai",
      description: "AI-powered voice resume builder for Indian job seekers. Speak in Hindi, English or Hinglish and get a professional ATS-friendly resume.",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: ["en-IN", "hi-IN"],
      offers: [
        {
          "@type": "Offer",
          name: "Free Plan",
          price: "0",
          priceCurrency: "INR",
          description: "1 resume, standard templates, PDF download",
        },
        {
          "@type": "Offer",
          name: "Pro Plan",
          price: "99",
          priceCurrency: "INR",
          billingIncrement: "P1M",
          description: "Unlimited resumes, premium templates, ATS analysis",
        },
      ],
    },
    {
      "@type": "Organization",
      "@id": "https://resumify.ai/#org",
      name: "Resumify AI",
      url: "https://resumify.ai",
      logo: "https://resumify.ai/logo.png",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@resumify.ai",
        availableLanguage: ["Hindi", "English"],
      },
      sameAs: [
        "https://twitter.com/resumifyai",
        "https://linkedin.com/company/resumifyai",
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://resumify.ai/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "Resume kaise banate hain Resumify AI pe?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Start Speaking button dabao, AI 5 sawaal poochegi. Apne jawaab Hindi ya English mein bolo. AI automatically ek professional resume banayega.",
          },
        },
        {
          "@type": "Question",
          name: "Is Resumify AI free?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Haan! Free plan mein aap 1 resume bana sakte hain. Pro plan ₹99/month pe unlimited resumes milte hain.",
          },
        },
        {
          "@type": "Question",
          name: "What is ATS score?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ATS (Applicant Tracking System) score batata hai ki aapka resume companies ke automated filters se kitna acha match karta hai. Higher score = better chances.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={outfit.variable} data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
