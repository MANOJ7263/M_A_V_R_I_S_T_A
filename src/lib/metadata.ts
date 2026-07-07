/**
 * Per-page metadata factory for Mavrrix.
 * Provides consistent title templates, descriptions, and OG tags across all pages.
 */

import type { Metadata } from "next";

const BASE_URL = "https://www.mavrrix.com"; // TODO: replace with live domain
const SITE_NAME = "Mavrrix";
const DEFAULT_DESCRIPTION =
  "Free 30-day internship programs for undergraduate students across AI/ML, Python, Data Science, Backend Development, and more. Earn a verified certificate from an MSME Registered & Startup India recognized organization.";

interface PageMetadataOptions {
  /** Page-specific title (without site suffix) */
  title: string;
  /** Page-specific description */
  description?: string;
  /** Canonical path (e.g. "/courses") */
  canonicalPath?: string;
  /** Override OG title (defaults to title) */
  ogTitle?: string;
  /** Override OG description (defaults to description) */
  ogDescription?: string;
  /** Override OG image URL */
  ogImage?: string;
  /** Mark page as noindex (e.g. for legal/policy pages) */
  noIndex?: boolean;
}

/**
 * Build a Metadata object for a given page.
 *
 * @example
 * export const metadata = buildPageMetadata({
 *   title: "Internship Courses",
 *   description: "Browse all 30+ Mavrrix internship tracks.",
 *   canonicalPath: "/courses",
 * });
 */
export function buildPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  ogTitle,
  ogDescription,
  ogImage,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  return {
    title,
    description,
    ...(canonicalPath && { alternates: { canonical: canonicalPath } }),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: ogTitle ?? `${title} | ${SITE_NAME}`,
      description: ogDescription ?? description,
      ...(ogImage && { images: [{ url: `${BASE_URL}${ogImage}` }] }),
      url: canonicalPath ? `${BASE_URL}${canonicalPath}` : BASE_URL,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle ?? `${title} | ${SITE_NAME}`,
      description: ogDescription ?? description,
      ...(ogImage && { images: [`${BASE_URL}${ogImage}`] }),
    },
    ...(noIndex && {
      robots: { index: false, follow: false },
    }),
  };
}
