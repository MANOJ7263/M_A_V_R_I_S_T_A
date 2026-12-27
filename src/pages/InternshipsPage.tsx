import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  GraduationCap,
  Laptop,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react'
import { internshipInfoApi, type InternshipInfoPayload } from '@/services/internshipInfoApi'
import { Accordion } from '@/components/ui/Accordion'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

const JOURNEY_STAGES = [
  { step: '01', title: 'Application', desc: 'Register and submit your internship & academic profile.' },
  { step: '02', title: 'Application Review', desc: 'Coordinators verify eligibility and submitted documents.' },
  { step: '03', title: 'Selection', desc: 'Approved candidates receive confirmation and offer dispatch.' },
  { step: '04', title: 'Onboarding', desc: 'Access portal guidelines, schedule, and cohort orientation.' },
  { step: '05', title: 'Domain Assignment', desc: 'Confirm your chosen technology track and cohort batch.' },
  { step: '06', title: 'Project & Task Assignment', desc: 'Receive weekly task briefs and project instructions.' },
  { step: '07', title: 'Submission', desc: 'Upload deliverables and repository links within weekly windows.' },
  { step: '08', title: 'Evaluation', desc: 'Technical reviewers grade submissions against clear rubrics.' },
  { step: '09', title: 'Completion', desc: 'Eligible interns receive verifiable completion documents.' },
]

export default function InternshipsPage() {
  const [data, setData] = useState<InternshipInfoPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const payload = await internshipInfoApi.getPublicInfo()
      setData(payload)
    } catch (err: any) {
      setError(err.message || 'Could not load internship program details.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const cfg = data?.config

  const deliverablesList = useMemo(() => {
    if (!cfg?.whatStudentsReceive) return []
    return cfg.whatStudentsReceive.split('\n').map((s) => s.trim()).filter(Boolean)
  }, [cfg?.whatStudentsReceive])

  const faqItems = useMemo(() => {
    if (!cfg?.faqs) return []
    return cfg.faqs
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [question, ...rest] = line.split('|')
        return { question: question.trim(), answer: rest.join('|').trim() }
      })
  }, [cfg?.faqs])

  return (
    <>
      <Helmet>
        <title>{cfg?.heroTitle ?? 'Internship Program | Mavrista Technologies'}</title>
        <meta
          name="description"
          content={cfg?.heroDescription ?? 'Mavrista structured 1, 2, and 3-month technical internship program.'}
        />
      </Helmet>

      {/* Hero */}
      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap gap-2.5">
            <Badge variant="new" className="bg-teal-900 text-teal-300 border-teal-700">
              Internship Program
            </Badge>
            {cfg && (
              <Badge variant={cfg.applicationsOpen ? 'available' : 'coming-soon'}>
                {cfg.applicationsOpen ? 'Applications Open' : 'Applications Currently Closed'}
              </Badge>
            )}
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold max-w-3xl">
            {cfg?.heroTitle ?? 'Mavrista Structured Technical Internship Program'}
          </h1>
          <p className="text-slate-300 text-lg max-w-3xl leading-relaxed">
            {cfg?.heroDescription ??
              'Practical 1, 2, and 3-month remote internship tracks with weekly deliverables, mentor evaluation, and verifiable documentation.'}
          </p>
          <div className="flex flex-wrap gap-3.5 pt-2">
            {(!cfg || cfg.applicationsOpen) ? (
              <Link to="/applications/student-internship">
                <Button size="lg">
                  Apply Now
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Button size="lg" disabled>
                Applications Closed
              </Button>
            )}
            <Link to="/projects">
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
              >
                <FolderKanban className="w-4 h-4" />
                View Projects
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="bg-slate-50 dark:bg-navy-950 py-20">
          <LoadingState label="Loading internship program..." />
        </div>
      ) : error || !data || !cfg ? (
        <div className="bg-slate-50 dark:bg-navy-950 py-20 px-4">
          <ErrorState message={error ?? 'Internship configuration unavailable.'} onRetry={load} />
        </div>
      ) : (
        <div className="bg-slate-50 dark:bg-navy-950 py-16 space-y-20">
          {/* 9-Stage Internship Journey */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-labelledby="journey-heading">
            <div className="mb-10">
              <Badge variant="info" className="mb-2">9-Stage Workflow</Badge>
              <h2 id="journey-heading" className="text-3xl font-bold text-navy-900 dark:text-white">
                Your Internship Journey
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {JOURNEY_STAGES.map((stage) => (
                <Card key={stage.step}>
                  <CardHeader className="pb-2 flex-row items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-mono text-xs font-bold">
                      {stage.step}
                    </span>
                    <CardTitle className="text-base">{stage.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{stage.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Available Domains */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-labelledby="domains-heading">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <Badge variant="new" className="mb-2">Technical Tracks</Badge>
                <h2 id="domains-heading" className="text-3xl font-bold text-navy-900 dark:text-white">
                  Available Internship Domains
                </h2>
              </div>
              <Link to="/programs" className="text-sm font-semibold text-teal-600 dark:text-teal-400 inline-flex items-center gap-1">
                Explore All Programs <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.domains.map((dom) => (
                <Card key={dom.id} className="flex flex-col card-hover">
                  <CardHeader>
                    <Badge variant="neutral" className="w-fit mb-1">{dom.category}</Badge>
                    <CardTitle className="text-base">{dom.title}</CardTitle>
                    <CardDescription className="text-xs">{dom.shortDescription}</CardDescription>
                  </CardHeader>
                  <CardFooter className="mt-auto justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      {dom.availableBatchCount} batch(es)
                    </span>
                    <Link to={`/programs/${dom.slug}`} className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
                      Details →
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>

          {/* Internship Information + What Students Receive */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8" aria-labelledby="info-heading">
            <div className="lg:col-span-8 space-y-6">
              <div>
                <Badge variant="info" className="mb-2">Program Specifications</Badge>
                <h2 id="info-heading" className="text-3xl font-bold text-navy-900 dark:text-white">
                  Internship Information
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { icon: Clock, label: 'Duration', value: cfg.durationSummary },
                  { icon: Laptop, label: 'Work Mode', value: cfg.workMode },
                  { icon: GraduationCap, label: 'Eligibility', value: cfg.eligibility },
                  { icon: ShieldCheck, label: 'Requirements', value: cfg.requirements },
                  { icon: Award, label: 'Fees Policy', value: cfg.feesNote },
                  { icon: Target, label: 'Program Expectations', value: cfg.expectations },
                ].map(({ icon: Icon, label, value }) => (
                  <Card key={label}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                        <Icon className="w-4 h-4" />
                        <CardTitle className="text-sm">{label}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{value}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                    <Users className="w-4 h-4" />
                    <CardTitle className="text-sm">Completion Criteria</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{cfg.completionCriteria}</p>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <Card>
                <CardHeader>
                  <Badge variant="available" className="w-fit mb-1">Authentic Deliverables</Badge>
                  <CardTitle>What Students Receive</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {deliverablesList.map((item) => (
                    <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                  {cfg.applicationsOpen && (
                    <Link to="/applications/student-internship" className="block pt-3">
                      <Button className="w-full">
                        Start Application <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>

              {data.openBatches.length > 0 && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                      <Calendar className="w-4 h-4" />
                      <CardTitle className="text-base">Open Cohort Batches</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {data.openBatches.slice(0, 5).map((b) => (
                      <Link
                        key={b.id}
                        to={`/programs/${b.domainSlug}`}
                        className="block rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-teal-500 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span className="text-slate-900 dark:text-white">{b.domainTitle}</span>
                          <Badge variant="neutral">{b.availableSeats} seats</Badge>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {b.batchCode} · {b.startDate} to {b.endDate}
                        </p>
                      </Link>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          </section>

          {/* Interactive FAQ Accordion */}
          {faqItems.length > 0 && (
            <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8" aria-labelledby="intern-faq-heading">
              <div className="text-center mb-8">
                <Badge variant="new" className="mb-2">FAQ</Badge>
                <h2 id="intern-faq-heading" className="text-3xl font-bold text-navy-900 dark:text-white">
                  Internship Questions
                </h2>
              </div>
              <Accordion items={faqItems} />
            </section>
          )}
        </div>
      )}
    </>
  )
}
