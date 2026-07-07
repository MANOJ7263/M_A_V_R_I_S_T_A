import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { CheckCircle2, X, AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "Mavrrix refund policy: when certificate fees are refundable, conditions for assessment fee refunds, and how to submit a refund request.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <>
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Legal
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Refund Policy
          </h1>
          <p className="text-slate-300">
            We believe you should know the refund rules clearly before you pay anything.
            This page is linked from the footer and certification pages — not buried in fine print.
          </p>
        </div>
      </div>

      <div className="bg-white min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10 text-slate-700 text-sm leading-relaxed">
          {/* Summary table */}
          <section aria-labelledby="refund-summary-heading">
            <h2 id="refund-summary-heading" className="text-xl font-bold text-navy-900 mb-4">
              At a glance
            </h2>
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-5 py-3 font-semibold text-slate-700">Scenario</th>
                    <th className="text-center px-5 py-3 font-semibold text-slate-700">Refundable?</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    {
                      scenario: "Certificate not yet issued, request within 7 days of payment",
                      refundable: true,
                    },
                    {
                      scenario: "Certificate already issued (PDF sent or hard copy dispatched)",
                      refundable: false,
                    },
                    {
                      scenario: "Request more than 7 days after payment, certificate not issued",
                      refundable: false,
                    },
                    {
                      scenario: "Assessment fee — technical error prevented you from sitting the assessment",
                      refundable: true,
                    },
                    {
                      scenario: "Assessment fee — you did not pass the assessment",
                      refundable: false,
                    },
                    {
                      scenario: "Assessment fee — you chose not to sit the assessment",
                      refundable: false,
                    },
                    {
                      scenario: "Enrollment (always free — no payment taken at enrollment)",
                      refundable: null,
                    },
                  ].map(({ scenario, refundable }) => (
                    <tr key={scenario} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 text-slate-600">{scenario}</td>
                      <td className="px-5 py-3.5 text-center">
                        {refundable === true && (
                          <span className="flex items-center justify-center gap-1 text-emerald-600 font-medium">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            Yes — full refund
                          </span>
                        )}
                        {refundable === false && (
                          <span className="flex items-center justify-center gap-1 text-slate-500">
                            <X className="w-4 h-4" aria-hidden="true" />
                            No
                          </span>
                        )}
                        {refundable === null && (
                          <span className="text-slate-400">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Detailed policy */}
          <section aria-labelledby="refund-detail-heading">
            <h2 id="refund-detail-heading" className="text-xl font-bold text-navy-900 mb-4">
              Detailed policy
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-navy-900 mb-2">
                  Certificate Fees (₹99 – ₹349)
                </h3>
                <p className="mb-2">
                  Certificate processing fees are non-refundable once the certificate has been
                  issued to you. &quot;Issued&quot; means:
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>For digital certificates: the secure download link has been sent to your registered email.</li>
                  <li>For hard-copy Premium tier: the physical certificate has been dispatched by courier.</li>
                </ul>
                <p className="mt-2">
                  If you have paid for a certificate but it has not yet been issued, you may
                  request a full refund within 7 calendar days of payment. Refunds requested
                  after the 7-day window for un-issued certificates will not be processed.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-navy-900 mb-2">
                  Assessment Fee (₹499)
                </h3>
                <p className="mb-2">
                  The ₹499 assessment fee is non-refundable in all circumstances except one:
                  if a <strong>technical error on Mavrrix&apos;s side</strong> (server outage,
                  platform failure, incorrect scheduling) prevented you from being able to sit
                  the proctored assessment on the date assigned to you.
                </p>
                <p>
                  In such cases, Mavrrix will either reschedule your assessment at no cost or
                  issue a full refund of the assessment fee at your choice.
                </p>
              </div>

              <div className="flex gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm text-amber-800">
                  <strong>Stipend is not guaranteed:</strong> A refund of the assessment fee
                  is not available simply because you did not pass the assessment or were not
                  allocated a stipend seat. Passing the assessment is a prerequisite for
                  stipend eligibility; it does not guarantee a stipend itself.
                </p>
              </div>
            </div>
          </section>

          {/* How to request */}
          <section aria-labelledby="refund-request-heading">
            <h2 id="refund-request-heading" className="text-xl font-bold text-navy-900 mb-4">
              How to request a refund
            </h2>
            <ol className="list-decimal list-inside space-y-2 ml-1">
              <li>
                Email{" "}
                <a href="mailto:mavrrixtechnologies@gmail.com" className="text-teal-600 hover:underline">
                  mavrrixtechnologies@gmail.com
                </a>{" "}
                with the subject line: <em>&quot;Refund Request — [your order ID]&quot;</em>
              </li>
              <li>Include your full name, registered email address, order/payment ID, and reason for the refund request.</li>
              <li>We will acknowledge your request within 1 business day and complete eligible refunds within 5–7 business days to your original payment method.</li>
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
