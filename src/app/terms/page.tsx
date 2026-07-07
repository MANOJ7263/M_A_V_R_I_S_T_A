import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Mavrrix Terms & Conditions: enrollment, certificate issuance, payment, stipend eligibility, and user obligations.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const lastUpdated = "July 2026"; // TODO: Update with actual last-reviewed date before launch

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
            Terms &amp; Conditions
          </h1>
          <p className="text-slate-300">Last reviewed: {lastUpdated}</p>
        </div>
      </div>

      <div className="bg-white min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 prose prose-slate max-w-none">
          <div className="space-y-8 text-slate-700 text-sm leading-relaxed">
            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">1. About Mavrrix</h2>
              <p>
                Mavrrix is an MSME Registered and Startup India (DPIIT) Recognized organization
                offering free 30-day technical internship programs for undergraduate students.
                {/* TODO: Insert full legal entity name and registered address once available */}
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">2. Enrollment</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>Enrollment in any internship program is free of charge.</li>
                <li>Enrollment is open to undergraduate students from any stream and any year.</li>
                <li>Each enrollment is for a specific domain and a specific monthly cohort.</li>
                <li>
                  Cohorts are limited in size to maintain mentorship quality. Enrollment on a
                  waitlist does not guarantee placement in the current cohort.
                </li>
                <li>
                  By enrolling, you agree to complete tasks honestly and submit original work.
                  Plagiarism or submission of AI-generated content without disclosure may result
                  in disqualification from certificate issuance.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">3. Certificate Issuance</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  Certificates are issued only upon successful completion of the 30-day program
                  (including the 3-day grace period if used) and payment of the selected
                  certificate tier fee.
                </li>
                <li>
                  &quot;Successful completion&quot; means a minimum passing grade on all four
                  weekly deliverables as assessed against the published rubric.
                </li>
                <li>
                  Certificate fees are one-time and non-refundable once the certificate has been
                  issued to you in digital or physical form. See the Refund Policy for full
                  details.
                </li>
                <li>
                  Mavrrix reserves the right to revoke a certificate if it discovers fraudulent
                  submission, plagiarism, or misrepresentation of identity during enrollment.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">4. Payments</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  All payments are processed through Razorpay, a PCI-DSS compliant payment
                  gateway. {/* TODO: Confirm payment gateway before launch */}
                </li>
                <li>Pricing is displayed in Indian Rupees (₹) inclusive of applicable taxes.</li>
                <li>
                  The ₹499 assessment fee for the Assessment + Stipend Track covers only the
                  cost of the proctored assessment and does not guarantee stipend payment.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">5. Stipend Track</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  Stipend eligibility requires passing the proctored domain assessment with the
                  minimum qualifying score published in the assessment brief.
                </li>
                <li>
                  Stipend payment is subject to available seats in the current stipend track batch.
                  Mavrrix does not guarantee stipend placement to all assessment-passing students.
                </li>
                <li>
                  Stipend amounts range from ₹500 to ₹2,000 per month. Exact amounts are
                  determined based on assessment score, domain, and batch availability.
                </li>
                <li>
                  Stipends are internship stipends, not employment remuneration. This arrangement
                  does not constitute a job offer or employment contract.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">6. Intellectual Property</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  Task briefs, reading material, and rubrics are the intellectual property of
                  Mavrrix and may not be redistributed, resold, or published without written
                  permission.
                </li>
                <li>
                  Work you submit as part of the program (projects, code, reports) remains your
                  intellectual property. By submitting, you grant Mavrrix a non-exclusive right
                  to use anonymized excerpts for program improvement and marketing purposes.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">7. Privacy</h2>
              <p>
                We collect only information necessary for program administration (name, email,
                college name, domain selection). We do not sell personal data to third parties.
                {/* TODO: Link to a full Privacy Policy page once drafted */}
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">8. Limitation of Liability</h2>
              <p>
                Mavrrix provides internship programs on an &quot;as-is&quot; basis. We make no guarantees
                about job placement, salary outcomes, or academic credit recognition. To the
                maximum extent permitted by applicable law, Mavrrix&apos;s liability for any claim
                arising out of these terms is limited to the amount paid by you for the relevant
                certificate tier.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">9. Governing Law</h2>
              <p>
                These terms are governed by the laws of India. Any disputes shall be subject to
                the exclusive jurisdiction of the courts located in [city].
                {/* TODO: Insert registered business city before launch */}
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">10. Updates to These Terms</h2>
              <p>
                We may update these terms periodically. The &quot;Last reviewed&quot; date at the top
                of this page reflects the most recent revision. Continued use of our services
                after a revision constitutes acceptance of the updated terms.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">11. Contact</h2>
              <p>
                For questions about these terms, write to{" "}
                {/* TODO: Replace with actual legal/support email */}
                <a href="mailto:support@mavrrix.com" className="text-teal-600 hover:underline">
                  support@mavrrix.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
