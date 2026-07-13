import { Helmet } from 'react-helmet-async'
import { Badge } from '@/components/ui/Badge'

export default function PrivacyPage() {
  const lastUpdated = 'July 2026'

  return (
    <>
      <Helmet>
        <title>Privacy Policy | Mavrista</title>
        <meta
          name="description"
          content="Mavrista Technologies Privacy Policy: how we collect, use, store, and protect your personal data."
        />
        <link rel="canonical" href="https://www.mavrista.com/privacy" />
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
            Privacy Policy
          </h1>
          <p className="text-slate-300">Last reviewed: {lastUpdated}</p>
        </div>
      </div>

      <div className="bg-white min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="space-y-8 text-slate-700 text-sm leading-relaxed">
            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">1. Who We Are</h2>
              <p>
                Mavrista Technologies is an MSME Registered and Startup India (DPIIT) Recognized
                organization based in Chennai, Tamil Nadu, India. We operate internship programs
                for undergraduate students. You can contact us at{' '}
                <a href="mailto:mavristatechnologies@gmail.com" className="text-teal-600 hover:underline">
                  mavristatechnologies@gmail.com
                </a>.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">2. Information We Collect</h2>
              <p className="mb-3">We collect the following information when you apply for or enroll in our internship programs:</p>
              <ul className="space-y-2 list-disc list-inside">
                <li>Full name</li>
                <li>Email address</li>
                <li>College or university name</li>
                <li>Academic year and stream</li>
                <li>Domain / internship track selected</li>
                <li>Task submissions and grades (stored for certificate issuance)</li>
              </ul>
              <p className="mt-3">
                We do not collect payment card details directly — all payments are processed
                through a third-party PCI-DSS compliant payment gateway.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">3. How We Use Your Data</h2>
              <ul className="space-y-2 list-disc list-inside">
                <li>To process your application and send your offer letter</li>
                <li>To manage your cohort enrollment and task access</li>
                <li>To issue and verify your internship completion certificate</li>
                <li>To communicate program updates, deadlines, and mentor feedback</li>
                <li>To improve our programs using anonymized, aggregated performance data</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">4. Data Sharing</h2>
              <p className="mb-3">We do not sell, rent, or trade your personal data to third parties. We may share data only in these limited circumstances:</p>
              <ul className="space-y-2 list-disc list-inside">
                <li>With domain mentors — limited to name and task submissions needed for grading</li>
                <li>With payment processors — only what is required to complete a transaction</li>
                <li>With government authorities — only if required by law</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">5. Data Retention</h2>
              <p>
                We retain your personal information for as long as your account is active or as
                needed to provide services and issue certificates. Certificate records (name,
                certificate ID, domain, dates) are retained indefinitely to support the
                verification portal. You may request deletion of other personal data by emailing
                us, subject to our legal obligations.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">6. Cookies</h2>
              <p>
                Our website uses essential cookies only — for session management and
                security. We do not use third-party tracking or advertising cookies.
                Analytics, if used, are privacy-preserving (no personally identifiable
                tracking).
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">7. Your Rights</h2>
              <p className="mb-3">You have the right to:</p>
              <ul className="space-y-2 list-disc list-inside">
                <li>Access the personal data we hold about you</li>
                <li>Correct inaccurate data</li>
                <li>Request deletion of your data (subject to legal retention requirements)</li>
                <li>Withdraw consent for marketing communications</li>
              </ul>
              <p className="mt-3">
                To exercise any of these rights, email{' '}
                <a href="mailto:mavristatechnologies@gmail.com" className="text-teal-600 hover:underline">
                  mavristatechnologies@gmail.com
                </a>{' '}
                with the subject line &quot;Privacy Request&quot;.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">8. Data Security</h2>
              <p>
                We use industry-standard measures to protect your data including HTTPS
                encryption, access controls, and secure password storage. However, no
                internet transmission is 100% secure. Please contact us immediately if you
                suspect unauthorized access to your account.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">9. Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy periodically. The &quot;Last reviewed&quot; date at
                the top reflects the most recent revision. We will notify enrolled students
                of material changes via email.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-navy-900 mb-3">10. Contact</h2>
              <p>
                For privacy-related questions, contact us at{' '}
                <a href="mailto:mavristatechnologies@gmail.com" className="text-teal-600 hover:underline">
                  mavristatechnologies@gmail.com
                </a>.
                We respond within 2 business days on business days (Monday–Friday, 10 AM–6 PM IST).
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
