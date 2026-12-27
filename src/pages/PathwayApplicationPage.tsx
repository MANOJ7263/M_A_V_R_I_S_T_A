import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowLeft, CheckCircle2, ClipboardList, Sparkles } from 'lucide-react'
import { getPathwayBySlug } from '@/data/applicationPathways'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { MultiStepApplicationForm } from '@/components/applications/MultiStepApplicationForm'

export default function PathwayApplicationPage() {
  const { pathwaySlug } = useParams<{ pathwaySlug: string }>()
  const pathway = getPathwayBySlug(pathwaySlug)

  if (!pathway) {
    return (
      <div className="pt-28 pb-20 min-h-screen bg-slate-50 dark:bg-navy-950">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Application Pathway Not Found</h1>
          <p className="text-slate-600 dark:text-slate-400">
            Select one of our three official pathways from the Application Center.
          </p>
          <Link to="/applications">
            <Button size="sm">
              <ArrowLeft className="w-4 h-4" /> Go to Application Center
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>{pathway.title} | Application Center | Mavrista Technologies</title>
        <meta name="description" content={pathway.shortDescription} />
      </Helmet>

      {/* Hero */}
      <section className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 text-sm text-teal-300 hover:text-teal-200 mb-5"
          >
            <ArrowLeft className="w-4 h-4" /> All Application Pathways
          </Link>
          <div className="max-w-3xl">
            <Badge variant="new" className="mb-3 bg-teal-900 text-teal-300 border-teal-700">
              {pathway.badge}
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-bold mb-4">{pathway.title}</h1>
            <p className="text-slate-300 text-lg leading-relaxed">{pathway.fullIntro}</p>
          </div>
        </div>
      </section>

      {/* Pathway Information + Embedded Form */}
      <section className="bg-slate-50 dark:bg-navy-950 py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  <CardTitle className="text-base">Eligibility</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {pathway.eligibility.map((e, i) => (
                    <li key={i}>• {e}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                  <CardTitle className="text-base">Benefits</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {pathway.benefits.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-indigo-500" />
                  <CardTitle className="text-base">Requirements</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {pathway.requirements.map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
                <p className="text-xs text-slate-400 mt-3">{pathway.workflowNote}</p>
              </CardContent>
            </Card>
          </div>

          <MultiStepApplicationForm pathway={pathway} />
        </div>
      </section>
    </>
  )
}
