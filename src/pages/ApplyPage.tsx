import { Helmet } from 'react-helmet-async'

const GOOGLE_FORM_URL = 'https://forms.gle/4buSD8scSn65SjnG9'

export default function ApplyPage() {
  return (
    <>
      <Helmet>
        <title>Apply — Free Internship Program | Mavrista</title>
        <meta
          name="description"
          content="Apply for a free internship at Mavrista. Choose your domain, fill in your details, and receive your offer letter within 24 hours. No payment required at enrollment."
        />
        <link rel="canonical" href="https://www.mavrista.com/apply" />
      </Helmet>

      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-teal-400 text-sm font-semibold mb-3 uppercase tracking-wider">
            Free Enrollment
          </p>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Apply for your free internship
          </h1>
          <p className="text-slate-300 text-lg max-w-xl">
            Fill in your details and we&apos;ll send your offer letter within 24 hours. No
            payment required at this stage — enrollment is completely free.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Google Form iframe */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <iframe
              src={GOOGLE_FORM_URL}
              width="100%"
              height="900"
              frameBorder="0"
              marginHeight={0}
              marginWidth={0}
              title="Mavrista Free Internship Application Form"
              className="w-full"
              style={{ minHeight: '900px' }}
            >
              Loading form…
            </iframe>
          </div>

          {/* Fallback link for users where iframe is blocked */}
          <p className="text-center text-sm text-slate-400 mt-4">
            Form not loading?{' '}
            <a
              href="https://forms.gle/4buSD8scSn65SjnG9"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-600 hover:underline font-medium"
            >
              Open form in a new tab →
            </a>
          </p>

          {/* Trust note */}
          <p className="text-center text-xs text-slate-400 mt-3">
            Your offer letter will be sent to your email within 24 hours.
            Questions? Email{' '}
            <a
              href="mailto:mavristatechnologies@gmail.com"
              className="text-teal-600 hover:underline"
            >
              mavristatechnologies@gmail.com
            </a>
          </p>
        </div>
      </div>
    </>
  )
}
