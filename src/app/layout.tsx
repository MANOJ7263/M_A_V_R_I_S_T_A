import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import Script from "next/script";
import { buildOrganizationSchema } from "@/lib/schema";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.mavrrix.com"), // TODO: replace with live domain
  title: {
    default: "Mavrrix — Free 30-Day Tech Internships with Verified Certificates",
    template: "%s | Mavrrix",
  },
  description:
    "Free 30-day internship programs for undergraduate students across AI/ML, Python, Data Science, Backend Development, and more. Earn a verified certificate from an MSME Registered & Startup India recognized organization.",
  keywords: [
    "free internship",
    "internship certificate",
    "undergraduate internship",
    "AI internship",
    "Python internship",
    "data science internship",
    "online internship India",
    "MSME certificate",
    "startup India internship",
  ],
  openGraph: {
    type: "website",
    siteName: "Mavrrix",
    title: "Mavrrix — Free 30-Day Tech Internships with Verified Certificates",
    description:
      "Free 30-day internship programs for UG students. Real tasks, real mentors, verified certificates starting at ₹99.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mavrrix — Free 30-Day Tech Internships",
    description:
      "Free enrollment, weekly hands-on tasks, verified completion certificate. Join the next cohort today.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = buildOrganizationSchema();

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="antialiased min-h-screen flex flex-col">
        {/* Organization JSON-LD */}
        <Script
          id="org-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
          strategy="beforeInteractive"
        />

        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
