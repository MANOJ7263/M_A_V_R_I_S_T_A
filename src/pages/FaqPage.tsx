import { Helmet } from 'react-helmet-async'
import { Badge } from '@/components/ui/Badge'
import { Accordion } from '@/components/ui/Accordion'
import { FAQ_ITEMS } from '@/data/faq'
import { buildFaqSchema } from '@/lib/schema'

// Group FAQs by category for display
const CATEGORY_ORDER = ['Enrollment', 'Program Structure', 'Certificate', 'Stipend', 'Payments']

type FaqCategory = (typeof CATEGORY_ORDER)[number]

const grouped = CATEGORY_ORDER.reduce<Record<FaqCategory, typeof FAQ_ITEMS>>(
  (acc, cat) => {
    acc[cat] = FAQ_ITEMS.filter((q) => q.category === cat)
    return acc
  },
  {} as Record<FaqCategory, typeof FAQ_ITEMS>
)

const CATEGORY_ICONS: Record<string, string> = {
  Enrollment: '🎓',
  'Program Structure': '📋',
  Certificate: '📜',
  Stipend: '💰',
  Payments: '🔐',
}

export default function FaqPage() {
  const faqSchema = buildFaqSchema(FAQ_ITEMS)

  return (
    <>
      <Helmet>
        <title>FAQ — Mavrista Internship Questions Answered</title>
        <meta
          name="description"
          content="Frequently asked questions about Mavrista internship programs: enrollment, task structure, grace periods, certificate verification, stipend track, and refund policy."
        />
        <link rel="canonical" href="https://www.mavrista.com/faq" />
      </Helmet>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Help
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Frequently Asked Questions
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            Honest answers about the program, certificates, and what you actually get.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
          {CATEGORY_ORDER.map((category) => {
            const items = grouped[category]
            if (!items || items.length === 0) return null
            return (
              <section
                key={category}
                aria-labelledby={`faq-cat-${category.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <div className="flex items-center gap-2 mb-5">
                  <span
                    className="text-xl"
                    role="img"
                    aria-label={`${category} category`}
                  >
                    {CATEGORY_ICONS[category]}
                  </span>
                  <h2
                    id={`faq-cat-${category.replace(/\s+/g, '-').toLowerCase()}`}
                    className="text-lg font-bold text-navy-900"
                  >
                    {category}
                  </h2>
                  <span className="text-xs text-slate-400 bg-slate-200 px-1.5 py-0.5 rounded-full ml-1">
                    {items.length}
                  </span>
                </div>
                <Accordion items={items} />
              </section>
            )
          })}

          {/* Contact prompt */}
          <section
            className="bg-white border border-slate-200 rounded-2xl p-6 text-center"
            aria-label="Contact support"
          >
            <p className="text-slate-700 font-medium mb-2">
              Still have a question?
            </p>
            <p className="text-slate-500 text-sm mb-4">
              We respond within 24 hours on business days.
            </p>
            <a
              href="mailto:mavristatechnologies@gmail.com"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-semibold transition-colors"
              id="faq-contact-email-cta"
            >
              mavristatechnologies@gmail.com
            </a>
          </section>
        </div>
      </div>
    </>
  )
}
