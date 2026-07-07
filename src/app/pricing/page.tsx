import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, X, AlertTriangle, ArrowRight, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DisclaimerBox } from "@/components/ui/DisclaimerBox";

export const metadata: Metadata = {
  title: "Certificate Pricing — Transparent & Honest",
  description:
    "Mavrrix certificate pricing is disclosed post-completion: Basic (₹99), Standard (₹199), Premium (₹349), and Assessment + Stipend Track (₹499). Enrollment is always free. No payment required to start.",
  alternates: { canonical: "/pricing" },
};

/* ── Pricing tier definitions ──────────────────────────────── */
const TIERS = [
  {
    id: "basic",
    name: "Basic",
    price: 99,
    subtitle: "Digital certificate only",
    popular: false,
    description: "Proof of completion with a download link sent to your email.",
    features: [
      { label: "Digital PDF certificate", included: true },
      { label: "Unique verifiable Certificate ID", included: true },
      { label: "MSME + Startup India seal", included: true },
      { label: "Hard-copy (physical) certificate", included: false },
      { label: "LinkedIn-optimised image export", included: false },
      { label: "Assessment + Stipend eligibility", included: false },
    ],
    cta: "Enroll free — pay after completion",
    ctaId: "pricing-basic-cta",
  },
  {
    id: "standard",
    name: "Standard",
    price: 199,
    subtitle: "Most popular",
    popular: true,
    description:
      "Digital certificate plus a LinkedIn-ready image for your profile and posts.",
    features: [
      { label: "Digital PDF certificate", included: true },
      { label: "Unique verifiable Certificate ID", included: true },
      { label: "MSME + Startup India seal", included: true },
      { label: "LinkedIn-optimised image export", included: true },
      { label: "Hard-copy (physical) certificate", included: false },
      { label: "Assessment + Stipend eligibility", included: false },
    ],
    cta: "Enroll free — pay after completion",
    ctaId: "pricing-standard-cta",
  },
  {
    id: "premium",
    name: "Premium",
    price: 349,
    subtitle: "Physical + digital",
    popular: false,
    description:
      "Everything in Standard, plus a high-quality printed certificate delivered to your address.",
    features: [
      { label: "Digital PDF certificate", included: true },
      { label: "Unique verifiable Certificate ID", included: true },
      { label: "MSME + Startup India seal", included: true },
      { label: "LinkedIn-optimised image export", included: true },
      { label: "Hard-copy (physical) certificate", included: true },
      { label: "Assessment + Stipend eligibility", included: false },
    ],
    cta: "Enroll free — pay after completion",
    ctaId: "pricing-premium-cta",
  },
  {
    id: "assessment",
    name: "Assessment Track",
    price: 499,
    subtitle: "Stipend eligibility",
    popular: false,
    description:
      "After program completion, sit a proctored domain assessment. Passing makes you eligible — not guaranteed — for a stipend-based extension role.",
    features: [
      { label: "Digital PDF certificate", included: true },
      { label: "Unique verifiable Certificate ID", included: true },
      { label: "MSME + Startup India seal", included: true },
      { label: "LinkedIn-optimised image export", included: true },
      { label: "Hard-copy (physical) certificate", included: false },
      { label: "Assessment + Stipend eligibility", included: true },
    ],
    cta: "Enroll free — pay after completion",
    ctaId: "pricing-assessment-cta",
  },
] as const;

/* ── What "included" icons look like ──────────────────────── */
function FeatureRow({ label, included }: { label: string; included: boolean }) {
  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-slate-100 last:border-0">
      {included ? (
        <CheckCircle2
          className="w-4 h-4 text-teal-600 flex-shrink-0"
          aria-hidden="true"
        />
      ) : (
        <X className="w-4 h-4 text-slate-300 flex-shrink-0" aria-hidden="true" />
      )}
      <span
        className={`text-sm ${
          included ? "text-slate-700" : "text-slate-400"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────── */
export default function PricingPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Pricing
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Transparent certificate pricing
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            Enrollment is always free. You only pay if you choose to download a
            certificate after completing the 30-day program. No payment required
            to start.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">

          {/* Stipend disclaimer — visible above the fold */}
          <DisclaimerBox variant="warning" title="Stipend is not guaranteed">
            The Assessment Track fee (₹499) covers the cost of the proctored
            domain assessment only. Passing the assessment makes you{" "}
            <strong>eligible</strong> for a stipend-based internship extension —
            it does not guarantee one. Actual stipend allocation depends on
            available seats in the current batch and domain. This is a paid
            internship stipend, not a job offer.
          </DisclaimerBox>

          {/* 4-column pricing table */}
          <section aria-labelledby="pricing-table-heading">
            <h2 id="pricing-table-heading" className="sr-only">
              Certificate pricing tiers
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`relative flex flex-col bg-white rounded-2xl border p-6 ${
                    tier.popular
                      ? "border-teal-500 shadow-lg shadow-teal-500/10 pricing-highlight"
                      : "border-slate-200 shadow-sm"
                  }`}
                >
                  {/* Popular badge */}
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge variant="popular">⭐ Most Popular</Badge>
                    </div>
                  )}

                  {/* Header */}
                  <div className="mb-5">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      {tier.subtitle}
                    </p>
                    <h3 className="text-lg font-bold text-navy-900 mb-1">
                      {tier.name}
                    </h3>
                    <p className="text-3xl font-bold text-navy-900">
                      ₹{tier.price}
                      <span className="text-sm font-normal text-slate-400">
                        {" "}
                        / certificate
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      {tier.description}
                    </p>
                  </div>

                  {/* Features */}
                  <div className="flex-1 mb-6">
                    {tier.features.map((f) => (
                      <FeatureRow
                        key={f.label}
                        label={f.label}
                        included={f.included}
                      />
                    ))}
                  </div>

                  {/* CTA */}
                  <Link href="/apply">
                    <span
                      id={tier.ctaId}
                      className={`flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                        tier.popular
                          ? "bg-teal-600 hover:bg-teal-700 text-white shadow-sm hover:shadow-md"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      {tier.cta}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>

                  {/* TODO: Replace Link above with Razorpay checkout button once student dashboard is ready.
                      Integration stub: see data/pricing.ts and next.config.ts for configuration notes. */}
                </div>
              ))}
            </div>
          </section>

          {/* Refund policy summary above fold */}
          <section
            aria-labelledby="refund-summary-heading"
            className="bg-white border border-slate-200 rounded-2xl p-6"
          >
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle
                className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h2
                  id="refund-summary-heading"
                  className="text-base font-bold text-navy-900 mb-1"
                >
                  Refund policy summary
                </h2>
                <p className="text-sm text-slate-600">
                  Certificate fees are non-refundable once issued (PDF download link
                  sent). If you request a refund before the certificate is issued and
                  within 7 days of payment, a full refund will be processed. The
                  Assessment Track fee is only refundable if a technical error on our
                  side prevented you from sitting the assessment.
                </p>
                <Link
                  href="/refund-policy"
                  className="inline-flex items-center gap-1 mt-2 text-sm text-teal-600 hover:underline"
                  id="pricing-refund-policy-link"
                >
                  Read full refund policy
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          {/* FAQ links */}
          <section className="text-center">
            <p className="text-slate-500 text-sm mb-2">
              Have questions about pricing, certificates, or the stipend track?
            </p>
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors"
              id="pricing-faq-link"
            >
              Read our FAQ →
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
