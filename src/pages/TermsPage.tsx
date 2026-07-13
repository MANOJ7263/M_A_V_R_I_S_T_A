import { Helmet } from 'react-helmet-async'
import { Badge } from '@/components/ui/Badge'

export default function TermsPage() {
  const lastUpdated = 'July 2026'

  return (
    <>
      <Helmet>
        <title>Terms & Conditions | Mavrista</title>
        <meta
          name="description"
          content="Mavrista Terms & Conditions: enrollment, certificate issuance, payment, and user obligations."
        />
        <link rel="canonical" href="https://www.mavrista.com/terms" />
      </Helmet>

      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Legal
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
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
              <h2 className="text-lg font-bold text-navy-900 mb-3">1. About Mavrista</h2>
              <p>
                Mavrista is an MSME Registered and Startup India (DPIIT) Recognized organization
                offering free technical internship programs of 1, 2, or 3 months for undergraduate students.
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

            <section id="internship-terms">
              <h2 className="text-lg font-bold text-navy-900 mb-3">3. Internship Terms &amp; Guidelines</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  <strong>Duration:</strong> Internships are flexible 1, 2, or 3-month programs as specified by the selected track and cohort.
                </li>
                <li>
                  <strong>Weekly Deliverables:</strong> Students must submit tasks weekly. Tasks will be reviewed by domain mentors, with feedback typically provided within 48 hours.
                </li>
                <li>
                  <strong>Academic Integrity:</strong> All task submissions must be the student&apos;s original work. Plagiarism, copying from other students, or submitting unverified AI-generated content is strictly prohibited and will result in disqualification.
                </li>
                <li>
                  <strong>Stipend Eligibility:</strong> Passing the proctored domain assessment is a prerequisite for stipend-based extension roles. Assessment slots are limited and stipends are merit-based and not guaranteed.
                </li>
                <li>
                  <strong>Termination:</strong> Mavrista reserves the right to terminate an internship enrollment at any time for non-submission of tasks, academic dishonesty, or violation of student code of conduct.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">4. Certificate Issuance</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  Certificates are issued only upon successful completion of the internship program
                  (including the 5-day grace period if used) and payment of the selected
                  certificate tier fee.
                </li>
                <li>
                  &quot;Successful completion&quot; means a minimum passing grade on all program
                  deliverables as assessed against the published rubric.
                </li>
                <li>
                  Certificate fees are one-time and non-refundable once the certificate has been
                  issued to you in digital or physical form. See the Refund Policy for full
                  details.
                </li>
                <li>
                  Mavrista reserves the right to revoke a certificate if it discovers fraudulent
                  submission, plagiarism, or misrepresentation of identity during enrollment.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">5. Payments</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  All payments are processed through Razorpay, a PCI-DSS compliant payment
                  gateway. {/* TODO: Confirm payment gateway before launch */}
                </li>
                <li>Pricing is displayed in Indian Rupees (₹) inclusive of applicable taxes.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">6. Intellectual Property</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  Task briefs, reading material, and rubrics are the intellectual property of
                  Mavrista and may not be redistributed, resold, or published without written
                  permission.
                </li>
                <li>
                  Work you submit as part of the program (projects, code, reports) remains your
                  intellectual property. By submitting, you grant Mavrista a non-exclusive right
                  to use anonymized excerpts for program improvement and marketing purposes.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">7. Privacy</h2>
              <p>
                We collect only information necessary for program administration (name, email,
                college name, domain selection). We do not sell personal data to third parties.
                For full details, see our{' '}
                <a href="/privacy" className="text-teal-600 hover:underline">
                  Privacy Policy
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">8. Limitation of Liability</h2>
              <p>
                Mavrista provides internship programs on an &quot;as-is&quot; basis. We make no guarantees
                about job placement, salary outcomes, or academic credit recognition. To the
                maximum extent permitted by applicable law, Mavrista&apos;s liability for any claim
                arising out of these terms is limited to the amount paid by you for the relevant
                certificate tier.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">9. Governing Law</h2>
              <p>
                These terms are governed by the laws of India. Any disputes shall be subject to
                the exclusive jurisdiction of the courts located in Chennai, Tamil Nadu.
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
                For questions about these terms, write to{' '}
                <a href="mailto:mavristatechnologies@gmail.com" className="text-teal-600 hover:underline">
                  mavristatechnologies@gmail.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
