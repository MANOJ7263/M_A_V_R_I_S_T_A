import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import {
  CheckCircle2,
  Building2,
  Rocket,
  Award,
  Users,
  Clock,
  Star,
  ChevronRight,
  Shield,
  BookOpen,
  ArrowRight,
  ExternalLink,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { CourseCard } from "@/components/ui/CourseCard";
import { Timeline } from "@/components/ui/Timeline";
import { Accordion } from "@/components/ui/Accordion";
import { AnnouncementTicker } from "@/components/ui/AnnouncementTicker";
import { TestimonialCard } from "@/components/ui/TestimonialCard";
import { HeroButtons } from "@/components/home/HomeClientComponents";
import { COURSES } from "@/data/courses";
import { FAQ_ITEMS } from "@/data/faq";
import { buildFaqSchema } from "@/lib/schema";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Mavrrix — Free 30-Day Internships with Verified Certificates",
  description:
    "Free 30-day internship programs for undergraduate students across 30+ domains. Real tasks, real mentors. Earn a verified certificate from an MSME Registered & Startup India (DPIIT) recognized organization.",
  alternates: { canonical: "/" },
};

// Show 6 available courses on homepage preview
const previewCourses = COURSES.filter((c) => c.status === "available").slice(0, 6);

// Show 5 FAQs on homepage
const homeFaq = FAQ_ITEMS.slice(0, 5);

// TODO: Replace placeholder testimonials with verified student quotes and photos before launch
const PLACEHOLDER_TESTIMONIALS = [
  {
    name: "Priya S.",
    college: "Anna University, Chennai",
    course: "Python Development",
    quote:
      "The task structure was exactly what I needed — clear briefs, graded rubrics, and real mentor feedback within two days. I finally have a portfolio project I'm proud to show.",
    rating: 5,
  },
  {
    name: "Arjun K.",
    college: "VIT, Vellore",
    course: "Machine Learning",
    quote:
      "I appreciated that the program didn't promise AICTE certification. The MSME seal is actually verifiable — my internship coordinator confirmed it when I showed them the portal.",
    rating: 5,
  },
  {
    name: "Meera R.",
    college: "BITS Pilani",
    course: "Data Science",
    quote:
      "The 3-day grace period for the final project was clearly stated before I enrolled — not buried in fine print. That transparency made me trust the program from day one.",
    rating: 5,
  },
];

export default function HomePage() {
  const faqSchema = buildFaqSchema(homeFaq);

  return (
    <>
      {/* FAQPage JSON-LD */}
      <Script
        id="faq-schema-home"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        strategy="beforeInteractive"
      />

      {/* ── ANNOUNCEMENT TICKER ───────────────────────────────── */}
      <AnnouncementTicker />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section
        className="relative bg-navy-900 text-white overflow-hidden"
        aria-labelledby="hero-heading"
      >
        {/* Subtle dot pattern */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
        {/* Teal glow */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-96 h-96 bg-teal-600 rounded-full filter blur-3xl opacity-10 -translate-y-1/2 translate-x-1/3"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 lg:pt-36 lg:pb-28">
          <div className="max-w-3xl">
            {/* Trust badges */}
            <div className="flex flex-wrap gap-3 mb-8" aria-label="Trust certifications">
              <div className="seal-badge" role="img" aria-label="MSME Registered Organization">
                <Building2 className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                MSME Registered Organization
              </div>
              <div className="seal-badge" role="img" aria-label="Startup India DPIIT Recognized">
                <Rocket className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                Startup India (DPIIT) Recognized
              </div>
            </div>

            {/* Headline */}
            <h1
              id="hero-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-5"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Free 30-Day Internship.{" "}
              <span className="text-teal-400">Real Tasks.</span>{" "}
              Verified Certificate.
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed mb-8 max-w-2xl">
              Task-based internship programs for UG students across all streams — apply free,
              learn by doing, earn a certificate backed by MSME and Startup India recognition.
            </p>

            {/* Interactive CTA buttons — client component */}
            <HeroButtons />

            {/* Trust metrics row */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
              {[
                "30+ courses across 6 domains",
                "30 days per program",
                "MSME + Startup India backed",
                "No credit card required",
              ].map((text) => (
                <span key={text} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-500" aria-hidden="true" />
                  {text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST BAR ─────────────────────────────────────────── */}
      <section className="bg-white border-y border-slate-100 py-8" aria-label="Program statistics">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              {
                icon: BookOpen,
                // TODO: Replace "30+" with verified course count before launch
                value: "30+",
                label: "Courses Available",
                note: "across 6 domains",
              },
              {
                icon: Clock,
                value: "30 Days",
                label: "Program Length",
                note: "+ 3-day grace on final task",
              },
              {
                icon: Users,
                // TODO: Replace with verified student enrollment count before launch
                value: "500+",
                label: "Students Enrolled",
                note: "growing monthly",
              },
              {
                icon: Shield,
                value: "MSME + DPIIT",
                label: "Organization Seals",
                note: "verifiable on govt portals",
              },
            ].map(({ icon: Icon, value, label, note }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <Icon className="w-5 h-5 text-teal-600 mb-1" aria-hidden="true" />
                <p className="text-2xl font-bold text-navy-900">{value}</p>
                <p className="text-sm font-medium text-slate-700">{label}</p>
                <p className="text-xs text-slate-400">{note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROGRAM TIMELINE ──────────────────────────────────── */}
      <section className="py-20 bg-slate-50" aria-labelledby="timeline-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-start">
            <div>
              <Badge variant="new" className="mb-4">
                Program Structure
              </Badge>
              <h2
                id="timeline-heading"
                className="text-3xl sm:text-4xl font-bold text-navy-900 mb-4 leading-tight"
              >
                Four weeks. Four milestones. One verified credential.
              </h2>
              <p className="text-slate-500 leading-relaxed mb-6">
                Every week has a clear objective, a deliverable, and a rubric — so you always
                know exactly what&apos;s expected. No ambiguous assignments, no scope creep.
              </p>
              <div className="flex flex-col gap-3">
                {[
                  { icon: Shield, text: "Graded task rubrics — not subjective scoring" },
                  { icon: CheckCircle2, text: "Mentor feedback within 48 hours of submission" },
                  { icon: Star, text: "3-day grace period for final submission — stated policy, not an exception" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2.5 text-sm text-slate-600">
                    <Icon className="w-4 h-4 text-teal-600 flex-shrink-0" aria-hidden="true" />
                    {text}
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link href="/how-it-works">
                  <Button variant="outline" size="md" id="timeline-details-cta">
                    See full details
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>
            <Timeline />
          </div>
        </div>
      </section>

      {/* ── COURSE CATALOG PREVIEW ────────────────────────────── */}
      <section className="py-20 bg-white" aria-labelledby="courses-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="new" className="mb-3">
                Internship Tracks
              </Badge>
              <h2
                id="courses-heading"
                className="text-3xl sm:text-4xl font-bold text-navy-900 leading-tight"
              >
                Choose your domain
              </h2>
              <p className="text-slate-500 mt-2">
                {previewCourses.length} domains open with full content. More launching when
                mentor curriculum is ready — we don&apos;t advertise what we haven&apos;t built.
              </p>
            </div>
            <Link
              href="/courses"
              className="flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors flex-shrink-0"
              aria-label="View all internship courses"
            >
              View all courses
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {previewCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CERTIFICATION SECTION ─────────────────────────────── */}
      <section className="py-20 bg-slate-50" aria-labelledby="cert-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left — text */}
            <div>
              <Badge variant="new" className="mb-4">
                Certification
              </Badge>
              <h2
                id="cert-heading"
                className="text-3xl sm:text-4xl font-bold text-navy-900 mb-4 leading-tight"
              >
                A certificate that&apos;s actually verifiable
              </h2>
              <p className="text-slate-500 leading-relaxed mb-6">
                Certificates are issued by an{" "}
                <strong className="text-slate-700">
                  MSME Registered &amp; Startup India (DPIIT) Recognized Organization
                </strong>
                . Both registrations are verifiable on government portals — employers can
                independently confirm authenticity.
              </p>

              {/* Registration seals */}
              <div className="space-y-3 mb-6">
                {[
                  {
                    icon: Building2,
                    title: "MSME Registered",
                    desc: "Udyam Registration portal, Ministry of MSME, Govt. of India",
                    link: "https://udyamregistration.gov.in",
                    linkLabel: "udyamregistration.gov.in",
                  },
                  {
                    icon: Rocket,
                    title: "Startup India (DPIIT) Recognized",
                    desc: "DPIIT Recognition, Ministry of Commerce, Govt. of India",
                    link: "https://www.startupindia.gov.in",
                    linkLabel: "startupindia.gov.in",
                  },
                  {
                    icon: Award,
                    title: "ISO 9001:2015 — Coming Soon",
                    desc: "Planned for Year 1–2. Not claimed until certification is obtained.",
                    link: null,
                    linkLabel: null,
                  },
                ].map(({ icon: Icon, title, desc, link, linkLabel }) => (
                  <div
                    key={title}
                    className={`flex gap-3 bg-white border border-slate-200 rounded-xl p-4 ${
                      title.includes("Coming Soon") ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center">
                      <Icon
                        className={`w-4.5 h-4.5 ${
                          title.includes("Coming Soon") ? "text-slate-400" : "text-teal-600"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 mb-0.5">{title}</p>
                      <p className="text-xs text-slate-500">{desc}</p>
                      {link && linkLabel && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-teal-600 hover:underline mt-1"
                        >
                          {linkLabel}
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <Link href="/certification">
                <Button variant="outline" size="md" id="cert-learn-more-cta">
                  Learn about certification →
                </Button>
              </Link>
            </div>

            {/* Right — certificate mockup */}
            {/* TODO: Replace with actual certificate image once designed */}
            <div
              className="bg-white border-2 border-slate-200 rounded-2xl aspect-[1.414/1] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden shadow-lg"
              role="img"
              aria-label="Sample Mavrrix internship completion certificate preview"
            >
              {/* Decorative borders */}
              <div
                className="absolute inset-4 border border-teal-200 rounded-xl pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute inset-6 border border-teal-100 rounded-lg pointer-events-none"
                aria-hidden="true"
              />
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-3">
                Certificate of Completion
              </p>
              <p
                className="text-2xl font-bold text-navy-900 mb-1"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Mavrrix Technologies
              </p>
              <p className="text-slate-400 text-xs mb-4">
                MSME Registered · Startup India (DPIIT) Recognized
              </p>
              <div className="w-16 h-0.5 bg-teal-400 mb-4" aria-hidden="true" />
              <p className="text-sm text-slate-500 mb-1">This certifies that</p>
              <p className="text-xl font-semibold text-navy-900 mb-1">Your Full Name</p>
              <p className="text-sm text-slate-500 mb-4">
                has successfully completed the 30-day
                <br />
                <strong>Python Development</strong> internship program
              </p>
              <div className="flex gap-8 text-xs text-slate-400">
                <span>Date: DD/MM/YYYY</span>
                <span>ID: MX-XXXXXX</span>
              </div>
              <p className="absolute bottom-3 text-[10px] text-slate-300">
                Sample layout — not a real certificate
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────── */}
      {/* TODO: Replace with real student testimonials before launch */}
      <section className="py-20 bg-white" aria-labelledby="testimonials-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge variant="new" className="mb-3">
              Student Feedback
            </Badge>
            <h2
              id="testimonials-heading"
              className="text-3xl sm:text-4xl font-bold text-navy-900"
            >
              What students say
            </h2>
            <p className="text-slate-500 mt-2 text-sm">
              {/* TODO: Replace placeholder testimonials with verified student quotes and photos before launch */}
              Placeholder testimonials — will be replaced with verified quotes after first cohort.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PLACEHOLDER_TESTIMONIALS.map((t) => (
              <TestimonialCard key={t.name} {...t} />
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ PREVIEW ───────────────────────────────────────── */}
      <section className="py-20 bg-slate-50" aria-labelledby="faq-heading">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge variant="new" className="mb-3">
              Common Questions
            </Badge>
            <h2 id="faq-heading" className="text-3xl sm:text-4xl font-bold text-navy-900">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-500 mt-2">
              Honest answers about the program, certificates, and what you actually get.
            </p>
          </div>
          <Accordion items={homeFaq} />
          <div className="text-center mt-8">
            <Link href="/faq">
              <Button variant="outline" size="md" id="faq-see-all-cta">
                See all {FAQ_ITEMS.length} questions →
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF / FOUNDING COHORT ───────────────────── */}
      <section
        className="py-16 bg-navy-900 text-white"
        aria-labelledby="social-proof-heading"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="social-proof-heading" className="text-2xl font-bold mb-3">
            First cohort launching soon
          </h2>
          <p className="text-slate-300 text-sm max-w-md mx-auto mb-8">
            We&apos;re building this the right way — content first, certificates second. Be among
            the founding cohort and help shape the program.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/apply">
              <span className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-sm transition-colors">
                Apply for free
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
            <Link href="/courses">
              <span className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl font-semibold text-sm transition-colors">
                Browse courses
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
