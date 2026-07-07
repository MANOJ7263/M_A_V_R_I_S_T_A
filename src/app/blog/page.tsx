import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog — Coming Soon",
  description:
    "The Mavrrix blog is coming soon. Articles on career advice, technical learning paths, internship tips, and industry insights for undergraduate students.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <>
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Blog
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Blog — Coming Soon
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            Career advice, technical learning paths, and internship insights for undergraduate students.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen flex items-center justify-center py-20">
        <div className="max-w-md mx-auto px-4 text-center">
          <div
            className="w-16 h-16 rounded-2xl bg-teal-50 flex items-center justify-center mx-auto mb-6"
            aria-hidden="true"
          >
            <BookOpen className="w-8 h-8 text-teal-600" />
          </div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">
            Articles launching with first cohort
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">
            We&apos;re preparing articles on technical career paths, interview preparation, and
            internship best practices. Check back after our first cohort completes.
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-semibold transition-colors"
          >
            Return to homepage
          </a>
        </div>
      </div>
    </>
  );
}
