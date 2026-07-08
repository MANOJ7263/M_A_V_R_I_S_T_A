import type { Metadata } from "next";
import { FinalYearProjectsClient } from "./FinalYearProjectsClient";

export const metadata: Metadata = {
  title: "Final Year Projects — Mavrrix Technologies",
  description:
    "Struggling with your final year project? Mavrrix Technologies provides mentor-led project development support for undergraduate students across AI/ML, Web Development, App Development, IoT, Data Science, and Cybersecurity. Submit your requirements and get a free consultation call.",
  alternates: { canonical: "/final-year-projects" },
};

export default function FinalYearProjectsPage() {
  return <FinalYearProjectsClient />;
}
