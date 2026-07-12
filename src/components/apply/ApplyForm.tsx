import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { COURSES } from "@/data/courses";

// Only show available courses in the dropdown
const AVAILABLE_COURSES = COURSES.filter((c) => c.status === "available");

const HOW_DID_YOU_HEAR = [
  "Google search",
  "LinkedIn",
  "Instagram",
  "Friend or colleague",
  "College / professor",
  "WhatsApp group",
  "Other",
];

type SubmitStatus = "idle" | "submitting" | "success" | "error";

export function ApplyForm() {
  const [status, setStatus] = useState<SubmitStatus>("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");

    // TODO: Wire application form to backend (options: Supabase, Notion API, Google Sheets + Apps Script)
    await new Promise((r) => setTimeout(r, 900));
    setStatus("success");
  };

  if (status === "success") {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
        <div
          className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center mx-auto mb-5"
          aria-hidden="true"
        >
          <CheckCircle2 className="w-8 h-8 text-teal-600" />
        </div>
        <h2
          className="text-2xl font-bold text-navy-900 mb-3"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Application received!
        </h2>
        <p className="text-slate-500 text-sm leading-relaxed mb-6">
          Check your email within 24 hours for your offer letter with next steps. Also check
          your spam / promotions folder if you don&apos;t see it.
        </p>
        <p className="text-xs text-slate-400">
          Questions? Email{" "}
          <a
            href="mailto:mavristatechnologies@gmail.com"
            className="text-teal-600 hover:underline"
          >
            mavristatechnologies@gmail.com
          </a>
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Free internship application form"
      className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6 shadow-sm"
    >
      {/* Full name */}
      <div>
        <label
          htmlFor="apply-name"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Full name{" "}
          <span aria-hidden="true" className="text-red-500">*</span>
        </label>
        <input
          id="apply-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition placeholder:text-slate-400"
          placeholder="As it should appear on your certificate"
          aria-required="true"
        />
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="apply-email"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Email address{" "}
          <span aria-hidden="true" className="text-red-500">*</span>
        </label>
        <input
          id="apply-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition placeholder:text-slate-400"
          placeholder="you@college.edu"
          aria-required="true"
        />
      </div>

      {/* Phone */}
      <div>
        <label
          htmlFor="apply-phone"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Phone number{" "}
          <span aria-hidden="true" className="text-red-500">*</span>
        </label>
        <input
          id="apply-phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition placeholder:text-slate-400"
          placeholder="+91 9XXXXXXXXX"
          aria-required="true"
        />
      </div>

      {/* College */}
      <div>
        <label
          htmlFor="apply-college"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          College / University{" "}
          <span aria-hidden="true" className="text-red-500">*</span>
        </label>
        <input
          id="apply-college"
          name="college"
          type="text"
          required
          autoComplete="organization"
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition placeholder:text-slate-400"
          placeholder="Your institution name"
          aria-required="true"
        />
      </div>

      {/* Degree & Year */}
      <div>
        <label
          htmlFor="apply-degree"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Degree &amp; year of study{" "}
          <span aria-hidden="true" className="text-red-500">*</span>
        </label>
        <input
          id="apply-degree"
          name="degree"
          type="text"
          required
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition placeholder:text-slate-400"
          placeholder="e.g. B.E. Computer Science, 2nd year"
          aria-required="true"
        />
      </div>

      {/* Preferred course */}
      <div>
        <label
          htmlFor="apply-course"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Preferred course{" "}
          <span aria-hidden="true" className="text-red-500">*</span>
        </label>
        <select
          id="apply-course"
          name="course"
          required
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition bg-white"
          aria-required="true"
        >
          <option value="">Select a course</option>
          {AVAILABLE_COURSES.map((course) => (
            <option key={course.id} value={course.slug}>
              {course.title} — {course.category}
            </option>
          ))}
        </select>
        <p className="text-xs text-slate-400 mt-1">
          Only currently available courses are listed.{" "}
          <a href="/courses" className="text-teal-600 hover:underline">
            View all courses →
          </a>
        </p>
      </div>

      {/* How did you hear */}
      <div>
        <label
          htmlFor="apply-referral"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          How did you hear about us?
        </label>
        <select
          id="apply-referral"
          name="referral"
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition bg-white"
        >
          <option value="">Select an option</option>
          {HOW_DID_YOU_HEAR.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Legal notice */}
      <p className="text-xs text-slate-400 leading-relaxed font-body">
        By submitting, you agree to our{" "}
        <a href="/terms" className="text-teal-600 hover:underline">
          Terms of Service
        </a>
        . Enrollment is completely free. Completion certificates are issued via email. A processing fee is only required if you choose to download your completion certificate.
      </p>

      {/* Submit */}
      <button
        type="submit"
        id="apply-submit-btn"
        disabled={status === "submitting"}
        className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-70 text-white rounded-xl font-semibold text-sm transition-all shadow-sm hover:shadow-md"
      >
        {status === "submitting" ? (
          "Submitting…"
        ) : (
          <>
            Submit application
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
