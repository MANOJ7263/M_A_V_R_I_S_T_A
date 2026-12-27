import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Globe,
  GraduationCap,
} from 'lucide-react'
import { APPLICATION_PATHWAYS } from '@/data/applicationPathways'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'

const PATHWAY_ICONS = {
  'student-internship': GraduationCap,
  'experienced-jobs': Briefcase,
  international: Globe,
}

export default function ApplicationCenterPage() {
  return (
    <>
      <Helmet>
        <title>Application Center | Mavrista Technologies</title>
        <meta
          name="description"
          content="Apply for Mavrista student internships, experienced engineering roles, or international remote tracks, and track your application status securely."
        />
      </Helmet>

      {/* Hero */}
      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
              Centralized Application Center
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">
              Choose Your Application Pathway
            </h1>
            <p className="text-slate-300 text-lg leading-relaxed">
              Select the pathway tailored to your background — review full eligibility, benefits, and requirements before submitting and tracking your application ID.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/applications/track">
              <Button variant="primary" size="md">
                <FileSearch className="w-4 h-4" />
                Track Existing Application
              </Button>
            </Link>
            <Link to="/apply">
              <Button variant="outline" size="md">
                <ClipboardCheck className="w-4 h-4" />
                Legacy Course Profile
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Pathway Selection Cards */}
      <section className="bg-slate-50 dark:bg-navy-950 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {APPLICATION_PATHWAYS.map((pathway) => {
              const Icon = PATHWAY_ICONS[pathway.slug]
              return (
                <Card key={pathway.slug} className="flex flex-col card-hover">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
                        <Icon className="w-6 h-6" />
                      </div>
                      <Badge variant="info">{pathway.badge}</Badge>
                    </div>
                    <CardTitle className="text-xl">{pathway.title}</CardTitle>
                    <CardDescription>{pathway.shortDescription}</CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                        Eligibility
                      </p>
                      <ul className="space-y-1.5">
                        {pathway.eligibility.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                        Benefits
                      </p>
                      <ul className="space-y-1.5">
                        {pathway.benefits.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                        Requirements
                      </p>
                      <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-400 list-disc pl-4">
                        {pathway.requirements.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>

                  <CardFooter className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <Link to={`/applications/${pathway.slug}`} className="w-full">
                      <Button variant="primary" size="md" className="w-full justify-center">
                        Apply Now
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              )
            })}
          </div>

          {/* Application Status Legend */}
          <Card>
            <CardHeader>
              <CardTitle>Application Lifecycle &amp; Tracking</CardTitle>
              <CardDescription>
                Every submitted application receives a unique reference (`APP-YYYYMMDD-XXXXXX`), duplicate prevention, secure document storage, and authenticated tracking.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {['Draft', 'Submitted', 'Under Review', 'Shortlisted', 'Approved', 'On Hold', 'Rejected', 'Withdrawn'].map(
                (st) => (
                  <Badge key={st} variant="neutral">
                    {st}
                  </Badge>
                )
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  )
}
