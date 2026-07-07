import type { Metadata } from "next";
import { CoursesClient } from "@/components/courses/CoursesClient";
import { COURSES, FILTER_TABS } from "@/data/courses";

export const metadata: Metadata = {
  title: "Internship Courses — 30 Domains Available",
  description:
    "Browse all Mavrrix internship courses across programming, AI & data, full-stack development, BI, design, and cybersecurity. 30-day free programs with verifiable certificates. MSME Registered & Startup India Recognized.",
  alternates: { canonical: "/courses" },
};

export default function CoursesPage() {
  return <CoursesClient courses={COURSES} filterTabs={FILTER_TABS} />;
}
