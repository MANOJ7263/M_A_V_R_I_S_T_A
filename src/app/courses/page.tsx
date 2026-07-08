import type { Metadata } from "next";
import { CoursesClient } from "@/components/courses/CoursesClient";
import { COURSES, FILTER_TABS } from "@/data/courses";

export const metadata: Metadata = {
  title: "Internship Courses — 25 Tracks Across 6 Domains",
  description:
    "Browse all 25 Mavrrix internship courses across Programming, AI, Development, Visualization, Security, and Testing. Free programs with verifiable certificates. MSME Registered & Startup India Recognized.",
  alternates: { canonical: "/courses" },
};

export default function CoursesPage() {
  return <CoursesClient courses={COURSES} filterTabs={FILTER_TABS} />;
}
