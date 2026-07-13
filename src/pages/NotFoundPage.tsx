import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>Page Not Found — Mavrista</title>
        <meta name="description" content="The page you're looking for doesn't exist. Head back to Mavrista home." />
      </Helmet>

      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-md">
          <p className="text-teal-600 text-sm font-semibold uppercase tracking-wider mb-3">
            404 — Page Not Found
          </p>
          <h1
            className="text-4xl sm:text-5xl font-bold text-navy-900 mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            This page doesn&apos;t exist.
          </h1>
          <p className="text-slate-500 text-lg mb-8">
            The URL you visited is either incorrect or the page has moved.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              Back to home
            </Link>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-sm font-semibold transition-colors"
            >
              Browse courses
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
