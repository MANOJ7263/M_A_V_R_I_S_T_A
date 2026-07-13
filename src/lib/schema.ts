import { FaqItem } from "@/data/faq";

export function buildFaqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Mavrista Technologies",
    url: "https://www.mavrista.com", // TODO: replace with live domain
    description:
      "Mavrista Technologies offers free 30-day internship programs for undergraduate students across 30+ technical and non-technical domains. MSME Registered & Startup India (DPIIT) Recognized. Verifiable certificates issued upon completion.",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "mavristatechnologies@gmail.com",
      availableLanguage: ["English", "Tamil"],
    },
    // TODO: Insert MSME Udyam Registration Number once registered
    // TODO: Insert DPIIT Recognition Number once recognized
    sameAs: [
      // TODO: Add LinkedIn, Instagram, Twitter company page URLs
    ],
  };
}

export function buildCourseSchema(course: {
  title: string;
  description: string;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    provider: {
      "@type": "Organization",
      name: "Mavrista",
      url: "https://www.mavrista.com", // TODO: replace with live domain
    },
    url: `https://www.mavrista.com/courses/${course.slug}`, // TODO: replace with live domain
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      duration: "P30D",
    },
  };
}
