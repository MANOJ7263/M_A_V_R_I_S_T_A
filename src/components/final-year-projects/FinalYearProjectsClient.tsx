import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  Users,
  Code2,
  Package,
  Brain,
  Globe,
  Smartphone,
  Cpu,
  BarChart3,
  Shield,
  Sparkles,
  ChevronDown,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

// ── Formspree integration ─────────────────────────────────────────────────
// 1. Go to https://formspree.io and sign up for free
// 2. Create a new form, set the email to mavristatechnologies@gmail.com
// 3. Copy the 8-character form ID from the endpoint URL
// 4. Replace "YOUR_FORM_ID" below with that ID (e.g., "xpwqkbzd")
const FORMSPREE_ENDPOINT = "https://formspree.io/mavristatechnologies@gmail.com";

const STEPS = [
  {
    icon: MessageSquare,
    number: "01",
    title: "Submit Your Requirements",
    desc: "Fill out our inquiry form with your project idea, domain, deadline, and budget. Takes under 3 minutes.",
  },
  {
    icon: Users,
    number: "02",
    title: "Free Consultation Call",
    desc: "Our team reviews your submission and schedules a free 30-minute scoping call within 24–48 hours.",
  },
  {
    icon: Code2,
    number: "03",
    title: "Development & Mentorship",
    desc: "We build the project alongside you with regular check-ins. You understand every component — not a black box.",
  },
  {
    icon: Package,
    number: "04",
    title: "Final Delivery",
    desc: "Complete source code, documentation, a project report, and presentation support for your viva or demo day.",
  },
];

const DOMAINS = [
  { label: "AI / ML", icon: Brain },
  { label: "Web Development", icon: Globe },
  { label: "App Development", icon: Smartphone },
  { label: "Data Science", icon: BarChart3 },
  { label: "Cybersecurity", icon: Shield },
  { label: "GenAI Applications", icon: Sparkles },
];

interface FormData {
  fullName: string;
  college: string;
  yearOfStudy: string;
  email: string;
  phone: string;
  projectDomain: string;
  projectDomainDetails: string;
  techStack: string;
  projectIdea: string;
  hasDeadline: string;
  deadline: string;
  teamSize: string;
  budget: string;
  hearAboutUs: string;
  consent: boolean;
}

const EMPTY: FormData = {
  fullName: "",
  college: "",
  yearOfStudy: "",
  email: "",
  phone: "",
  projectDomain: "",
  projectDomainDetails: "",
  techStack: "",
  projectIdea: "",
  hasDeadline: "",
  deadline: "",
  teamSize: "",
  budget: "",
  hearAboutUs: "",
  consent: false,
};

type Errors = Partial<Record<keyof FormData, string>>;

// Reusable field wrapper
function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div data-error={error ? "true" : undefined}>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
          <AlertCircle className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all placeholder:text-slate-400";
const inputErrorClass = "border-red-400 focus:ring-red-400 focus:border-red-400";

export function FinalYearProjectsClient() {
  const [form, setForm] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const formRef = useRef<HTMLDivElement>(null);

  const set = (key: keyof FormData, val: string | boolean) =>
    setForm((f) => ({ ...f, [key]: val }));

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const validate = (): Errors => {
    const e: Errors = {};
    // Name: must contain letters, allow spaces, hyphens, apostrophes — reject purely numeric or digit-containing
    const nameRegex = /^[A-Za-z][A-Za-z\s'\-]{1,}$/;
    if (!form.fullName.trim()) {
      e.fullName = "Full name is required";
    } else if (/\d/.test(form.fullName)) {
      e.fullName = "Name must not contain numbers";
    } else if (!nameRegex.test(form.fullName.trim())) {
      e.fullName = "Please enter a valid full name (letters only)";
    }
    // College: must look like a real institution name — letters required, reject purely numeric
    const collegeRegex = /^[A-Za-z][A-Za-z0-9\s,.'\-&()]{2,}$/;
    if (!form.college.trim()) {
      e.college = "College / university name is required";
    } else if (/^[\d\s]+$/.test(form.college.trim())) {
      e.college = "Please enter a valid institution name";
    } else if (!collegeRegex.test(form.college.trim())) {
      e.college = "Please enter a valid institution name";
    }
    if (!form.yearOfStudy) e.yearOfStudy = "Year of study is required";
    // Email: strict RFC-like pattern
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)) e.email = "Valid email address is required";
    // Phone: accept optional +91 prefix, then exactly 10 digits (with optional spaces/hyphens)
    const digitsOnly = form.phone.replace(/[\s\-]/g, '').replace(/^\+91/, '');
    if (!digitsOnly.match(/^[6-9]\d{9}$/)) e.phone = "Enter a valid 10-digit Indian mobile number (e.g., +91 98765 43210)";
    if (!form.projectDomain) e.projectDomain = "Please select a project domain";
    if (form.projectDomain === "Other" && !form.projectDomainDetails.trim()) {
      e.projectDomainDetails = "Please specify your project domain";
    }
    if (!form.teamSize) e.teamSize = "Please select a team size";
    if (!form.budget) e.budget = "Please select a budget range";
    if (form.hasDeadline === "yes" && !form.deadline) e.deadline = "Please select your submission deadline";
    if (!form.consent) e.consent = "You must agree to be contacted";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstErr = document.querySelector("[data-error='true']");
      firstErr?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setErrors({});
    setStatus("submitting");
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          "Full Name": form.fullName,
          "College / University": form.college,
          "Year of Study": form.yearOfStudy,
          "Email": form.email,
          "Phone / WhatsApp": form.phone,
          "Project Domain": form.projectDomain === "Other" ? `Other (${form.projectDomainDetails})` : form.projectDomain,
          "Preferred Tech Stack": form.techStack || "Not specified",
          "Project Idea / Requirements": form.projectIdea || "Not provided",
          "Has Fixed Deadline": form.hasDeadline,
          "Deadline Date": form.hasDeadline === "yes" ? form.deadline : "N/A",
          "Team Size": form.teamSize,
          "Budget Range": form.budget,
          "Heard About Us Via": form.hearAboutUs || "Not specified",
          _subject: `Major/Minor Project Inquiry — ${form.fullName} | ${form.projectDomain}`,
        }),
      });
      if (res.ok) {
        setStatus("success");
        setForm(EMPTY);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative bg-navy-900 text-white overflow-hidden pt-28 pb-20">
        {/* Gradient orbs */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-teal-600/10 blur-3xl" />
          <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-violet-600/10 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center font-body">
          <div className="flex flex-wrap gap-3 justify-center mb-5">
            <Badge
              variant="new"
              className="bg-navy-800 text-teal-300 border-slate-700"
            >
              Paid Service — Separate from Free Internships
            </Badge>
            <Badge
              variant="new"
              className="bg-teal-950 text-teal-200 border-teal-800"
            >
              Software Projects Only — No Hardware/IoT Support
            </Badge>
          </div>

          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6 max-w-4xl mx-auto text-white"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Major & Minor Projects?{" "}
            <span className="text-teal-400">We&apos;ll Build It</span>{" "}
            With You.
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 leading-relaxed mb-8 max-w-2xl mx-auto">
            Struggling with your university projects? Our mentors help you design, build, and
            document your customized software project — across AI/ML, Web Development,
            App Dev, Data Science, Cybersecurity, and more.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={scrollToForm}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-base transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              Submit Inquiry
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <Link to="/courses">
              <span className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl font-semibold text-base transition-all">
                Browse free internships instead
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────────────────────────── */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="new" className="mb-3">
              Process
            </Badge>
            <h2
              className="text-3xl sm:text-4xl font-bold text-navy-900"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              How it works
            </h2>
            <p className="text-slate-500 mt-2 max-w-xl mx-auto">
              From idea to viva-ready project in 4 steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0">
                    <step.icon className="w-5 h-5 text-teal-600" aria-hidden="true" />
                  </div>
                  <span
                    className="text-2xl font-bold text-teal-600/20"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    {step.number}
                  </span>
                </div>
                <h3 className="font-semibold text-navy-900 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DOMAINS ──────────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2
              className="text-2xl sm:text-3xl font-bold text-navy-900"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Domains we cover
            </h2>
            <p className="text-slate-500 mt-2 text-sm">
              Not sure which domain fits? Tell us your idea and we&apos;ll guide you.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {DOMAINS.map((d) => (
              <div
                key={d.label}
                className="flex items-center gap-2.5 px-5 py-3 rounded-2xl border border-slate-200 bg-slate-50 hover:border-teal-300 hover:bg-teal-50 transition-all group"
              >
                <d.icon
                  className="w-5 h-5 text-teal-600 group-hover:scale-110 transition-transform"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-slate-700">{d.label}</span>
              </div>
            ))}
            <div className="flex items-center gap-2.5 px-5 py-3 rounded-2xl border border-dashed border-slate-300 bg-white">
              <span className="text-sm font-medium text-slate-400">Something else? Ask us.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── INQUIRY FORM ──────────────────────────────────────────── */}
      <section
        className="py-20 bg-slate-50"
        ref={formRef}
        id="inquiry-form"
        aria-labelledby="form-heading"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge variant="new" className="mb-3">
              Get Started
            </Badge>
            <h2
              id="form-heading"
              className="text-3xl sm:text-4xl font-bold text-navy-900"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Submit your project inquiry
            </h2>
            <p className="text-slate-500 mt-2">
              Fill in the details below. We&apos;ll review and get back to you within 24–48 hours.
            </p>
          </div>

          {/* Success state */}
          {status === "success" ? (
            <div className="bg-white rounded-2xl border border-teal-200 p-10 text-center shadow-sm">
              <div className="w-14 h-14 rounded-full bg-teal-50 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7 text-teal-600" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2">Thanks! We&apos;ll reach out soon.</h3>
              <p className="text-slate-500 text-sm mb-6">
                Your inquiry has been received. Our team will contact you via email or WhatsApp within
                24–48 hours to schedule a free consultation call.
              </p>
              <button
                onClick={() => setStatus("idle")}
                className="text-teal-600 text-sm font-medium hover:underline"
              >
                Submit another inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8"
            >
              {/* ── Contact Info ── */}
              <fieldset>
                <legend className="text-base font-semibold text-navy-900 mb-4 pb-2 border-b border-slate-100 w-full">
                  Contact Information
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Full Name" required error={errors.fullName}>
                    <input
                      type="text"
                      id="fullName"
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(e) => set("fullName", e.target.value)}
                      placeholder="Your full name"
                      className={cn(inputClass, errors.fullName && inputErrorClass)}
                      aria-required="true"
                      aria-describedby={errors.fullName ? "err-fullName" : undefined}
                    />
                  </Field>
                  <Field label="College / University" required error={errors.college}>
                    <input
                      type="text"
                      id="college"
                      value={form.college}
                      onChange={(e) => set("college", e.target.value)}
                      placeholder="Your institution name"
                      className={cn(inputClass, errors.college && inputErrorClass)}
                      aria-required="true"
                    />
                  </Field>
                  <Field label="Year of Study / Graduation Status" required error={errors.yearOfStudy}>
                    <select
                      id="yearOfStudy"
                      value={form.yearOfStudy}
                      onChange={(e) => set("yearOfStudy", e.target.value)}
                      className={cn(inputClass, errors.yearOfStudy && inputErrorClass)}
                      aria-required="true"
                    >
                      <option value="">Select year…</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                      <option>Graduate</option>
                    </select>
                  </Field>
                  <Field label="Email Address" required error={errors.email}>
                    <input
                      type="email"
                      id="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      placeholder="you@example.com"
                      className={cn(inputClass, errors.email && inputErrorClass)}
                      aria-required="true"
                    />
                  </Field>
                  <Field
                    label="Phone / WhatsApp Number"
                    required
                    error={errors.phone}
                  >
                    <input
                      type="tel"
                      id="phone"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      placeholder="+91 98765 43210"
                      className={cn(inputClass, errors.phone && inputErrorClass)}
                      aria-required="true"
                    />
                  </Field>
                </div>
              </fieldset>

              {/* ── Project Details ── */}
              <fieldset>
                <legend className="text-base font-semibold text-navy-900 mb-4 pb-2 border-b border-slate-100 w-full">
                  Project Details
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Project Domain" required error={errors.projectDomain}>
                    <select
                      id="projectDomain"
                      value={form.projectDomain}
                      onChange={(e) => {
                        set("projectDomain", e.target.value);
                        if (e.target.value !== "Other") set("projectDomainDetails", "");
                      }}
                      className={cn(inputClass, errors.projectDomain && inputErrorClass)}
                      aria-required="true"
                    >
                      <option value="">Select domain…</option>
                      <option>AI / ML</option>
                      <option>Web Development</option>
                      <option>App Development</option>
                      <option>Data Science</option>
                      <option>Cybersecurity</option>
                      <option>Other</option>
                    </select>
                  </Field>
                  <Field label="Preferred Tech Stack" error={errors.techStack}>
                    <input
                      type="text"
                      id="techStack"
                      value={form.techStack}
                      onChange={(e) => set("techStack", e.target.value)}
                      placeholder="e.g., React + Spring Boot — leave blank if unsure"
                      className={cn(inputClass)}
                    />
                  </Field>
                  {form.projectDomain === "Other" && (
                    <div className="col-span-1 sm:col-span-2">
                      <Field label="Specify Project Domain" required error={errors.projectDomainDetails}>
                        <input
                          type="text"
                          id="projectDomainDetails"
                          value={form.projectDomainDetails}
                          onChange={(e) => set("projectDomainDetails", e.target.value)}
                          placeholder="e.g., Devops pipeline, computer vision custom app..."
                          className={cn(inputClass, errors.projectDomainDetails && inputErrorClass)}
                          aria-required="true"
                        />
                      </Field>
                    </div>
                  )}

                  {/* Deadline toggle */}
                  <Field
                    label="Do you have a fixed submission deadline?"
                    error={errors.hasDeadline}
                  >
                    <div className="flex gap-3">
                      {["yes", "no"].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => {
                            set("hasDeadline", val);
                            if (val === "no") set("deadline", "");
                          }}
                          className={cn(
                            "flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all",
                            form.hasDeadline === val
                              ? "bg-teal-600 text-white border-teal-600"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                          )}
                        >
                          {val === "yes" ? "Yes" : "No"}
                        </button>
                      ))}
                    </div>
                  </Field>

                  {/* Conditional date picker */}
                  {form.hasDeadline === "yes" && (
                    <Field
                      label="Submission / Exam Deadline"
                      required
                      error={errors.deadline}
                    >
                      <input
                        type="date"
                        id="deadline"
                        value={form.deadline}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => set("deadline", e.target.value)}
                        className={cn(inputClass, errors.deadline && inputErrorClass)}
                        aria-required="true"
                      />
                    </Field>
                  )}
                </div>

                {/* Brief idea */}
                <div className="mt-4">
                  <Field label="Brief Project Idea / Requirements" error={errors.projectIdea}>
                    <textarea
                      id="projectIdea"
                      rows={4}
                      value={form.projectIdea}
                      onChange={(e) => set("projectIdea", e.target.value)}
                      placeholder="Describe your idea, or leave blank if you'd like our team to suggest one based on your domain."
                      className={cn(inputClass, "resize-none")}
                    />
                  </Field>
                </div>
              </fieldset>

              {/* ── Logistics ── */}
              <fieldset>
                <legend className="text-base font-semibold text-navy-900 mb-4 pb-2 border-b border-slate-100 w-full">
                  Logistics
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Team Size" required error={errors.teamSize}>
                    <select
                      id="teamSize"
                      value={form.teamSize}
                      onChange={(e) => set("teamSize", e.target.value)}
                      className={cn(inputClass, errors.teamSize && inputErrorClass)}
                      aria-required="true"
                    >
                      <option value="">Select…</option>
                      <option>Solo</option>
                      <option>2 members</option>
                      <option>3 members</option>
                      <option>4+ members</option>
                    </select>
                  </Field>

                  <Field label="Budget Range" required error={errors.budget}>
                    <select
                      id="budget"
                      value={form.budget}
                      onChange={(e) => set("budget", e.target.value)}
                      className={cn(inputClass, errors.budget && inputErrorClass)}
                      aria-required="true"
                    >
                      <option value="">Select range…</option>
                      <option>Under ₹5,000</option>
                      <option>₹5,000 – ₹10,000</option>
                      <option>₹10,000 – ₹20,000</option>
                      <option>₹20,000+</option>
                      <option>Not sure yet</option>
                    </select>
                  </Field>

                  <Field label="How did you hear about us?" error={errors.hearAboutUs}>
                    <select
                      id="hearAboutUs"
                      value={form.hearAboutUs}
                      onChange={(e) => set("hearAboutUs", e.target.value)}
                      className={cn(inputClass)}
                    >
                      <option value="">Select… (optional)</option>
                      <option>Instagram</option>
                      <option>LinkedIn</option>
                      <option>Friend / Referral</option>
                      <option>Google Search</option>
                      <option>College / Campus</option>
                      <option>Other</option>
                    </select>
                  </Field>
                </div>
              </fieldset>

              {/* ── Consent ── */}
              <div data-error={errors.consent ? "true" : undefined}>
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative mt-0.5 flex-shrink-0">
                    <input
                      type="checkbox"
                      id="consent"
                      checked={form.consent}
                      onChange={(e) => set("consent", e.target.checked)}
                      className="sr-only"
                      aria-required="true"
                    />
                    <div
                      className={cn(
                        "w-5 h-5 rounded border-2 transition-all flex items-center justify-center",
                        form.consent
                          ? "bg-teal-600 border-teal-600"
                          : errors.consent
                          ? "border-red-400 bg-white"
                          : "border-slate-300 bg-white group-hover:border-teal-400"
                      )}
                      onClick={() => set("consent", !form.consent)}
                      aria-hidden="true"
                    >
                      {form.consent && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                  <span className="text-sm text-slate-600 leading-relaxed">
                    I agree to be contacted via email or WhatsApp regarding this inquiry. View our{" "}
                    <Link
                      to="/privacy"
                      className="text-teal-600 hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                {errors.consent && (
                  <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1 ml-8">
                    <AlertCircle className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                    {errors.consent}
                  </p>
                )}
              </div>

              {/* Error banner */}
              {status === "error" && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Something went wrong. Please check your internet connection and try again, or
                    email us directly at{" "}
                    <a
                      href="mailto:mavristatechnologies@gmail.com"
                      className="underline font-medium"
                    >
                      mavristatechnologies@gmail.com
                    </a>
                    .
                  </span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-base transition-all shadow-sm hover:shadow-md"
              >
                {status === "submitting" ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    Submit Inquiry
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-400">
                We respond within 24–48 hours on business days (Mon–Sat, 10 AM–6 PM IST).
              </p>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
