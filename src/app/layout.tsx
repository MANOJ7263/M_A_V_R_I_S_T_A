import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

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
    default: "Mavrrix — Free Tech Internships with Verified Certificates",
    template: "%s | Mavrrix",
  },
  description:
    "Free internship programs (1, 2, or 3 months) for undergraduate students across AI/ML, Python, Data Science, Backend Development, and more. Earn a verified certificate from an MSME Registered & Startup India recognized organization.",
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
    title: "Mavrrix — Free Tech Internships with Verified Certificates",
    description:
      "Free internship programs (1–3 months) for UG students. Real tasks, real mentors, verified certificates.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mavrrix — Free Tech Internships",
    description:
      "Free enrollment, hands-on tasks, verified completion certificate. Join the next cohort today.",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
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
