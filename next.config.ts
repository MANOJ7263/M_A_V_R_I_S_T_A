import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* ── Image optimisation ───────────────────────────────────── */
  images: {
    // TODO: Add external image domains here when using next/image with remote src
    // e.g. "res.cloudinary.com", "images.unsplash.com"
    remotePatterns: [],
    // Default formats for modern browsers
    formats: ["image/avif", "image/webp"],
  },

  /* ── Security headers ─────────────────────────────────────── */
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: [
          // Prevent MIME type sniffing
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          // Prevent clickjacking
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          // XSS protection (legacy browsers)
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          // Referrer policy — safe default
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          // Permissions policy — disable unnecessary browser features
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          /*
           * TODO: Tighten Content-Security-Policy before production launch.
           * The current policy allows 'unsafe-inline' for styles (required by
           * Tailwind CSS v4 runtime) and 'unsafe-eval' is omitted.
           * Tighten after auditing all inline script usage.
           *
           * Minimal CSP for this stack:
           * default-src 'self';
           * script-src 'self' 'unsafe-inline' https://checkout.razorpay.com;
           * style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
           * font-src 'self' https://fonts.gstatic.com;
           * img-src 'self' data: blob:;
           * connect-src 'self' https://api.razorpay.com;
           * frame-src https://api.razorpay.com;
           */
        ],
      },
    ];
  },

  /* ── Metadata base URL (used by next/og and metadata API) ─── */
  // TODO: Set NEXT_PUBLIC_SITE_URL env var in Vercel deployment settings
  // metadataBase is set in layout.tsx from process.env.NEXT_PUBLIC_SITE_URL

  /* ── Compiler options ─────────────────────────────────────── */
  // Remove console.log in production
  compiler: {
    removeConsole: process.env.NODE_ENV === "production"
      ? { exclude: ["error", "warn"] }
      : false,
  },

  /* ── Redirects ────────────────────────────────────────────── */
  async redirects() {
    return [
      // Canonical redirect for any trailing-slash URLs
      // Next.js handles this automatically, but explicit for clarity
    ];
  },
};

export default nextConfig;
