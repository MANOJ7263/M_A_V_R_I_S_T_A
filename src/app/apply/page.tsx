import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply/ApplyForm";

export const metadata: Metadata = {
  title: "Apply — Free 30-Day Internship",
  description:
    "Apply for a free 30-day internship at Mavrrix. Choose your domain, fill in your details, and receive your offer letter within 24 hours. No payment required at enrollment.",
  alternates: { canonical: "/apply" },
};

export default function ApplyPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-teal-400 text-sm font-semibold mb-3 uppercase tracking-wider">
            Free Enrollment
          </p>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Apply for your free internship
          </h1>
          <p className="text-slate-300 text-lg max-w-xl">
            Fill in your details and we&apos;ll send your offer letter within 24 hours. No
            payment required at this stage — enrollment is completely free.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen py-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <ApplyForm />
        </div>
      </div>
    </>
  );
}
