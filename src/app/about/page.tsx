import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { Building2, Rocket, Target, Mail, ExternalLink, Users, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "About Mavrrix Technologies — MSME Registered Internship Organization",
  description:
    "About Mavrrix Technologies: our mission to democratise internship access for Indian undergraduates, our MSME & Startup India registrations, and how to contact us.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            About
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            About Mavrrix Technologies
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            We&apos;re building the internship program we wish had existed when we were
            undergraduates — honest, structured, and actually useful for a technical career.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">

          {/* Mission */}
          <section aria-labelledby="mission-heading">
            <div className="grid md:grid-cols-2 gap-10 items-start">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Target className="w-5 h-5 text-teal-600" aria-hidden="true" />
                  <h2 id="mission-heading" className="text-2xl font-bold text-navy-900">
                    Our Mission
                  </h2>
                </div>
                <p className="text-slate-600 leading-relaxed mb-4">
                  Most Indian undergraduates can&apos;t access quality internship experience
                  because they don&apos;t know the right people at the right companies. This
                  creates a compounding disadvantage: fewer experiences → weaker résumés →
                  harder placements.
                </p>
                <p className="text-slate-600 leading-relaxed mb-4">
                  Mavrrix Technologies exists to break that cycle. We offer structured,
                  mentor-led, free internship programs in technical and non-technical domains —
                  with real tasks, graded rubrics, and verifiable certificates issued under
                  legitimate organizational registrations.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  We only charge for certificate issuance — a deliberate choice that means any
                  student can participate regardless of economic background, and cost only comes
                  after value has already been delivered.
                </p>
              </div>
              <div className="space-y-4">
                {[
                  {
                    icon: "🎯",
                    title: "Skills over signaling",
                    desc: "We design tasks to build genuine, demonstrable skills — not to look impressive on paper.",
                  },
                  {
                    icon: "🔍",
                    title: "Honesty first",
                    desc: "We don't claim certifications we don't hold (AICTE). Our registrations are real and verifiable on government portals.",
                  },
                  {
                    icon: "📋",
                    title: "Transparency by default",
                    desc: "Every policy — grace period, stipend conditions, refund rules — is in plain language before you pay anything.",
                  },
                  {
                    icon: "🌱",
                    title: "Launch right, not fast",
                    desc: "We only open domains when content and mentors are fully ready. No half-baked tracks with inflated promises.",
                  },
                ].map(({ icon, title, desc }) => (
                  <div
                    key={title}
                    className="flex gap-3 bg-white border border-slate-200 rounded-xl p-4"
                  >
                    <span className="text-2xl flex-shrink-0" role="img" aria-hidden="true">
                      {icon}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-navy-900 mb-0.5">{title}</p>
                      <p className="text-sm text-slate-500">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Registration Status */}
          <section aria-labelledby="registration-heading">
            <h2 id="registration-heading" className="text-2xl font-bold text-navy-900 mb-6">
              Registration Status
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-teal-600" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy-900">MSME Registered</p>
                    <p className="text-xs text-slate-400">via Udyam Registration portal</p>
                  </div>
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Registration body</dt>
                    <dd className="font-medium text-slate-700">Ministry of MSME, Govt. of India</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Udyam Number</dt>
                    {/* TODO: Insert MSME Udyam Registration Number (format: UDYAM-XX-XX-XXXXXXX) */}
                    <dd className="font-mono text-slate-400 text-xs">TODO — pending registration</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Verify at</dt>
                    <dd>
                      <a
                        href="https://udyamregistration.gov.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal-600 hover:underline text-xs flex items-center gap-1"
                        aria-label="Verify MSME on Udyam portal (opens in new tab)"
                      >
                        udyamregistration.gov.in
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center">
                    <Rocket className="w-5 h-5 text-teal-600" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy-900">Startup India Recognized</p>
                    <p className="text-xs text-slate-400">DPIIT Recognition under Startup India</p>
                  </div>
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Recognition body</dt>
                    <dd className="font-medium text-slate-700">DPIIT, Ministry of Commerce</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">DPIIT Ref No.</dt>
                    {/* TODO: Insert DPIIT Startup India Recognition Number */}
                    <dd className="font-mono text-slate-400 text-xs">TODO — pending recognition</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Verify at</dt>
                    <dd>
                      <a
                        href="https://www.startupindia.gov.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal-600 hover:underline text-xs flex items-center gap-1"
                        aria-label="Verify on Startup India portal (opens in new tab)"
                      >
                        startupindia.gov.in
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* CIN placeholder */}
            <p className="text-xs text-slate-400 mt-3 font-mono">
              {/* TODO: Insert CIN (Company Identification Number) once incorporated */}
              CIN: TODO — insert once company is incorporated under Companies Act
            </p>
          </section>

          {/* Team */}
          <section aria-labelledby="team-heading">
            <div className="flex items-center gap-2 mb-6">
              <Users className="w-5 h-5 text-teal-600" aria-hidden="true" />
              <h2 id="team-heading" className="text-2xl font-bold text-navy-900">Team</h2>
            </div>
            {/* TODO: Add real team member photos and bios before launch */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-400 text-sm">
              <p className="font-medium text-slate-600 mb-1">Team profiles coming soon</p>
              <p className="text-xs">
                {/* TODO: Add team member photos and bios to /about */}
                We&apos;re a small founding team building in public. Team section will go live with the first cohort.
              </p>
            </div>
          </section>

          {/* Contact */}
          <section aria-labelledby="contact-heading">
            <h2 id="contact-heading" className="text-2xl font-bold text-navy-900 mb-6">
              Contact
            </h2>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-0.5">Email</p>
                    <a
                      href="mailto:mavrrixtechnologies@gmail.com"
                      className="text-sm text-teal-600 hover:underline"
                    >
                      mavrrixtechnologies@gmail.com
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-0.5">Location</p>
                    <p className="text-sm text-slate-600">Chennai, Tamil Nadu, India</p>
                  </div>
                </div>
                {/* TODO: Add LinkedIn, Instagram, WhatsApp links once social profiles are created */}
              </div>
              <p className="text-xs text-slate-400 mt-4">
                We respond within 24 hours on business days (Monday–Friday, 10 AM–6 PM IST).
              </p>
            </div>
          </section>

        </div>
      </div>
    </>
  );
}
