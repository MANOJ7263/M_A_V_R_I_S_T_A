import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { DisclaimerBox } from "@/components/ui/DisclaimerBox";
import { Building2, Rocket, Award, ExternalLink, CheckCircle2, X } from "lucide-react";

export const metadata: Metadata = {
  title: "Certification — MSME Registered & Startup India Recognized",
  description:
    "Mavrrix certificates are issued by an MSME Registered and Startup India (DPIIT) Recognized organization. Learn what the certificate covers, how it's verified, and what it means for your career.",
  alternates: { canonical: "/certification" },
};

export default function CertificationPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Certification
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            What makes the certificate credible?
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            Honest answers about our organizational registration, what the seals mean,
            and what the certificate does — and doesn&apos;t — claim.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
          {/* Our registrations */}
          <div>
            <h2 className="text-2xl font-bold text-navy-900 mb-6">Our organizational registrations</h2>
            <div className="grid md:grid-cols-3 gap-5">
              {/* MSME */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center mb-4">
                  <Building2 className="w-5 h-5 text-teal-600" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-navy-900 mb-2">MSME Registered Organization</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-4">
                  Registered under the Micro, Small & Medium Enterprises Act via the Udyam Registration
                  portal — a free, government-issued registration that verifies us as a legitimate
                  Indian business entity.
                </p>
                {/* TODO: Insert Udyam Registration Number once registered */}
                <p className="text-xs text-slate-400 font-mono bg-slate-50 border border-slate-200 rounded px-3 py-2">
                  Udyam No: [TODO — insert after registration]
                </p>
                <a
                  href="https://udyamregistration.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-3 text-xs text-teal-600 hover:underline"
                  aria-label="Verify MSME registration on Udyam portal (opens in new tab)"
                >
                  Verify on Udyam portal
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>

              {/* Startup India */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center mb-4">
                  <Rocket className="w-5 h-5 text-teal-600" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-navy-900 mb-2">Startup India (DPIIT) Recognized</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-4">
                  Recognized by the Department for Promotion of Industry and Internal Trade (DPIIT)
                  under the Startup India initiative — a verifiable government recognition status.
                </p>
                {/* TODO: Insert DPIIT Recognition Number once recognized */}
                <p className="text-xs text-slate-400 font-mono bg-slate-50 border border-slate-200 rounded px-3 py-2">
                  DPIIT Ref No: [TODO — insert after recognition]
                </p>
                <a
                  href="https://www.startupindia.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-3 text-xs text-teal-600 hover:underline"
                  aria-label="Verify on Startup India portal (opens in new tab)"
                >
                  Verify on Startup India portal
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>

              {/* ISO — Coming Soon */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 opacity-60">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                  <Award className="w-5 h-5 text-slate-400" aria-hidden="true" />
                </div>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-navy-900">ISO 9001:2015 Quality</h3>
                  <Badge variant="coming-soon">Planned</Badge>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed mb-4">
                  ISO 9001:2015 certification (via an accredited certification body) is planned
                  for Year 1–2 once revenue stabilizes. This badge slot will activate once
                  certification is obtained. Not claimed until then.
                </p>
                <p className="text-xs text-slate-400 italic">
                  Badge slot reserved — no certification claimed at launch.
                </p>
              </div>
            </div>
          </div>

          {/* What the certificate states */}
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div>
              <h2 className="text-2xl font-bold text-navy-900 mb-4">What the certificate states</h2>
              <ul className="space-y-3">
                {[
                  "Your full name as registered during enrollment",
                  "The domain completed (e.g., 'Python Development')",
                  "The 30-day internship duration (start and end dates)",
                  "Tasks completed and overall performance grade",
                  "Issuance date and a unique verifiable certificate ID",
                  "Issued by Mavrrix — MSME Registered & Startup India (DPIIT) Recognized",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>

              <h3 className="text-lg font-bold text-navy-900 mt-8 mb-3">What the certificate does NOT claim</h3>
              <ul className="space-y-3">
                {[
                  "AICTE approval or affiliation (AICTE certifies institutions, not private programs)",
                  "Government employment guarantee or job placement",
                  "University credit equivalence",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-500">
                    <X className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Certificate preview placeholder */}
            <div>
              <h2 className="text-2xl font-bold text-navy-900 mb-4">Certificate preview</h2>
              {/* TODO: Replace with an actual certificate image once designed */}
              <div
                className="bg-white border-2 border-slate-200 rounded-2xl aspect-[1.414/1] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden"
                role="img"
                aria-label="Sample Mavrrix internship completion certificate preview"
              >
                {/* Decorative border */}
                <div className="absolute inset-4 border border-teal-200 rounded-xl pointer-events-none" aria-hidden="true" />
                <div className="absolute inset-6 border border-teal-100 rounded-lg pointer-events-none" aria-hidden="true" />

                <p className="text-xs uppercase tracking-widest text-slate-400 mb-3">Certificate of Completion</p>
                <p className="text-2xl font-bold text-navy-900 mb-1" style={{ fontFamily: "var(--font-heading)" }}>
                  Mavrrix Technologies
                </p>
                <p className="text-slate-400 text-xs mb-4">MSME Registered · Startup India (DPIIT) Recognized</p>
                <div className="w-16 h-0.5 bg-teal-400 mb-4" aria-hidden="true" />
                <p className="text-sm text-slate-500 mb-1">This certifies that</p>
                <p className="text-xl font-semibold text-navy-900 mb-1">Your Full Name</p>
                <p className="text-sm text-slate-500 mb-4">
                  has successfully completed the 30-day<br />
                  <strong>Python Development</strong> internship program
                </p>
                <div className="flex gap-8 text-xs text-slate-400">
                  <span>Date: DD/MM/YYYY</span>
                  <span>ID: MX-XXXXXX</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 text-center mt-2">
                Sample layout — final design may vary slightly. PDF issued via secure download link.
              </p>
            </div>
          </div>

          {/* AICTE disclaimer */}
          <DisclaimerBox variant="warning" title="Note on AICTE">
            Mavrrix does not claim AICTE approval or affiliation. AICTE (All India Council for
            Technical Education) only certifies academic institutions — not private internship
            programs. Any internship provider claiming AICTE endorsement without an institutional
            tie-up is making an inaccurate claim. Our certificates are backed by verifiable MSME
            and DPIIT registrations — accurate credentials that employers can verify independently.
          </DisclaimerBox>

          {/* Verify CTA */}
          <div className="bg-navy-900 text-white rounded-2xl p-8 text-center">
            <h2 className="text-xl font-bold mb-2">Verify a certificate right now</h2>
            <p className="text-slate-300 text-sm mb-5">
              Employers can independently verify any Mavrrix certificate using the Certificate ID
              printed on the document.
            </p>
            <a
              href="/verify"
              className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-sm transition-colors"
              id="cert-verify-cta"
            >
              Go to verification portal →
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
