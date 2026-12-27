import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  Layers,
  Send,
  Users,
} from 'lucide-react'
import { programsApi, type ProgramDetailPayload } from '@/services/programsApi'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Accordion } from '@/components/ui/Accordion'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Select, Textarea } from '@/components/ui/FormFields'
import { ErrorState, LoadingState } from '@/components/ui/States'

function splitLines(raw?: string | null): string[] {
  if (!raw) return []
  return raw.split('\n').map((l) => l.trim()).filter(Boolean)
}

export default function ProgramDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const location = useLocation()
  const { user } = useAuth()
  const { showToast } = useToast()

  const [detail, setDetail] = useState<ProgramDetailPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedBatchId, setSelectedBatchId] = useState('')
  const [selectedDuration, setSelectedDuration] = useState('1 Month')
  const [collegeName, setCollegeName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [statementOfPurpose, setStatementOfPurpose] = useState('')
  const [applying, setApplying] = useState(false)
  const [submittedAppNumber, setSubmittedAppNumber] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!slug) return
    setLoading(true)
    setError(null)
    try {
      const payload = await programsApi.getPublicProgramBySlug(slug)
      setDetail(payload)
      const firstOpen = payload.batches.find((b) => b.availableSeats > 0)
      setSelectedBatchId(firstOpen?.id ?? '')
      const durations = payload.program.durationOptions.split(',').map((d) => d.trim()).filter(Boolean)
      if (durations.length > 0) setSelectedDuration(durations[0])
    } catch (err: any) {
      setError(err.message || 'Training program not found.')
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    load()
    setSubmittedAppNumber(null)
  }, [load])

  const program = detail?.program
  const objectives = useMemo(() => splitLines(program?.learningObjectives), [program?.learningObjectives])
  const syllabusLines = useMemo(() => splitLines(program?.syllabusTopics), [program?.syllabusTopics])
  const technologies = useMemo(
    () => (program?.skills ? program.skills.split(',').map((s) => s.trim()).filter(Boolean) : []),
    [program?.skills]
  )
  const projects = useMemo(
    () =>
      splitLines(program?.projectsSummary).map((line) => {
        const [title, ...rest] = line.split('|')
        return { title: title.trim(), desc: rest.join('|').trim() }
      }),
    [program?.projectsSummary]
  )
  const faqs = useMemo(
    () =>
      splitLines(program?.faqs).map((line) => {
        const [question, ...rest] = line.split('|')
        return { question: question.trim(), answer: rest.join('|').trim() }
      }),
    [program?.faqs]
  )
  const durationOptions = useMemo(
    () =>
      (program?.durationOptions ?? '1 Month,2 Months,3 Months')
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => ({ label: d, value: d })),
    [program?.durationOptions]
  )

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!program) return
    setApplying(true)
    try {
      const created = await programsApi.applyToProgram(program.slug, {
        batchId: selectedBatchId || undefined,
        selectedDuration,
        collegeName: collegeName.trim() || undefined,
        phoneNumber: phoneNumber.trim() || undefined,
        statementOfPurpose: statementOfPurpose.trim() || undefined,
      })
      setSubmittedAppNumber(created.applicationNumber)
      showToast(`Application Submitted (${created.applicationNumber})`, {
        description: `Enrolled request recorded for ${program.title}.`,
        variant: 'success',
      })
      await load()
    } catch (err: any) {
      showToast('Application failed', { description: err.message, variant: 'error' })
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 pt-32">
        <LoadingState label="Loading training program..." />
      </div>
    )
  }

  if (error || !program) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 pt-32 px-4">
        <ErrorState message={error || 'Program not found.'} onRetry={load} />
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>{program.title} | Training Programs — Mavrista</title>
        <meta name="description" content={program.shortDescription} />
      </Helmet>

      {/* Hero */}
      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/programs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 hover:text-teal-200 mb-6">
            <ArrowLeft className="w-3.5 h-3.5" />
            All Training Programs
          </Link>
          <div className="flex flex-wrap gap-2.5 mb-4">
            <Badge variant="new" className="bg-teal-900 text-teal-300 border-teal-700">{program.category}</Badge>
            <Badge variant={program.enrollmentOpen ? 'available' : 'coming-soon'}>
              {program.enrollmentOpen ? 'Enrollment Open' : 'Enrollment Closed'}
            </Badge>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">{program.title}</h1>
          <p className="text-slate-300 text-lg max-w-3xl leading-relaxed">{program.description}</p>
        </div>
      </section>

      <div className="bg-slate-50 dark:bg-navy-950 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Cols */}
          <div className="lg:col-span-7 space-y-8">
            {/* Program Metadata Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { label: 'Duration Tracks', value: program.durationOptions },
                { label: 'Skill Level', value: program.skillLevel },
                { label: 'Delivery Method', value: program.deliveryMethod },
                { label: 'Program Fee', value: Number(program.feeInr) === 0 ? 'Free' : `₹${Number(program.feeInr).toLocaleString('en-IN')}` },
              ].map((meta) => (
                <Card key={meta.label}>
                  <CardContent className="p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{meta.label}</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{meta.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {objectives.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Learning Objectives</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {objectives.map((obj) => (
                    <div key={obj} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Modules */}
            {detail && detail.modules.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Curriculum</span>
                  </div>
                  <CardTitle>Learning Modules</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {detail.modules.map((mod) => (
                    <div key={mod.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">
                          Module {mod.moduleOrder}: {mod.title}
                        </p>
                        {mod.durationLabel && <Badge variant="neutral">{mod.durationLabel}</Badge>}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{mod.topics}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Detailed Syllabus */}
            {syllabusLines.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Detailed Syllabus</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {syllabusLines.map((line) => (
                    <div key={line} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                      <Layers className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Technologies & Projects */}
            <div className="grid sm:grid-cols-2 gap-6">
              {technologies.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Technologies Covered</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {technologies.map((tech) => (
                      <span key={tech} className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-950 text-xs font-mono">
                        {tech}
                      </span>
                    ))}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Eligibility &amp; Requirements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-start gap-2">
                    <Users className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span><strong>Eligibility:</strong> {program.eligibility}</span>
                  </p>
                  {program.requirements && (
                    <p className="flex items-start gap-2">
                      <GraduationCap className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <span><strong>Requirements:</strong> {program.requirements}</span>
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {projects.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                    <FolderKanban className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Hands-On</span>
                  </div>
                  <CardTitle>Included Projects</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {projects.map((p) => (
                    <div key={p.title} className="rounded-xl bg-slate-50 dark:bg-navy-950 p-3.5 border border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{p.title}</p>
                      {p.desc && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{p.desc}</p>}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Available Batches */}
            {detail && detail.batches.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                    <Calendar className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Cohorts</span>
                  </div>
                  <CardTitle>Upcoming &amp; Open Batches</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {detail.batches.map((b) => (
                    <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{b.name} ({b.batchCode})</p>
                        <p className="text-xs text-slate-500">
                          {b.startDate} to {b.endDate}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="neutral">{b.availableSeats} / {b.maxSeats} seats left</Badge>
                        <Badge variant={b.status === 'OPEN' ? 'available' : 'info'}>{b.status}</Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {faqs.length > 0 && (
              <section aria-labelledby="prog-faq-heading">
                <h2 id="prog-faq-heading" className="text-2xl font-bold text-navy-900 dark:text-white mb-4">
                  Frequently Asked Questions
                </h2>
                <Accordion items={faqs} />
              </section>
            )}
          </div>

          {/* Right 5 Cols: Apply Card */}
          <div id="apply" className="lg:col-span-5 lg:sticky lg:top-24">
            <Card>
              <CardHeader>
                <CardTitle>Apply for {program.title}</CardTitle>
                <CardDescription>
                  Program Fee: {Number(program.feeInr) === 0 ? 'Free' : `₹${Number(program.feeInr).toLocaleString('en-IN')}`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!program.enrollmentOpen ? (
                  <div className="rounded-xl bg-slate-100 dark:bg-navy-950 p-4 text-sm text-slate-600 dark:text-slate-300">
                    Enrollment for this program is currently closed. Check upcoming cohorts or browse other open tracks.
                  </div>
                ) : !user ? (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Sign in or create a free student account to apply for this training program and select an open batch.
                    </p>
                    <div className="flex flex-col gap-2.5">
                      <Link to="/login" state={{ from: location }}>
                        <Button className="w-full">Sign In to Apply</Button>
                      </Link>
                      <Link to="/register">
                        <Button variant="outline" className="w-full">Create Student Account</Button>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="space-y-4">
                    {submittedAppNumber && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/60 p-4 text-sm text-emerald-900 dark:text-emerald-200">
                        <p className="font-semibold">Application Submitted: {submittedAppNumber}</p>
                        <p className="text-xs mt-1">
                          Need to complete your full onboarding documents?{' '}
                          <Link to="/complete-profile" className="underline font-semibold">
                            Open Profile Onboarding
                          </Link>
                        </p>
                      </div>
                    )}

                    <Select
                      label="Duration Track *"
                      value={selectedDuration}
                      onChange={(e) => setSelectedDuration(e.target.value)}
                      options={durationOptions}
                    />

                    {detail && detail.batches.length > 0 && (
                      <Select
                        label="Select Batch"
                        value={selectedBatchId}
                        onChange={(e) => setSelectedBatchId(e.target.value)}
                        options={[
                          { label: 'Next Available Cohort', value: '' },
                          ...detail.batches.map((b) => ({
                            label: `${b.batchCode} — ${b.startDate} (${b.availableSeats} seats left)`,
                            value: b.id,
                          })),
                        ]}
                      />
                    )}

                    <Input
                      label="College / University"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="Your institution name"
                    />

                    <Input
                      label="Phone / WhatsApp Number"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+91 98765 43210"
                    />

                    <Textarea
                      label="Learning Goals / Statement"
                      rows={3}
                      value={statementOfPurpose}
                      onChange={(e) => setStatementOfPurpose(e.target.value)}
                      placeholder="What skills or projects are you aiming to build?"
                    />

                    <Button type="submit" disabled={applying} className="w-full">
                      <Send className="w-4 h-4" />
                      {applying ? 'Submitting Application...' : 'Submit Program Application'}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related Programs */}
        {detail && detail.relatedPrograms.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
            <h2 className="text-2xl font-bold text-navy-900 dark:text-white mb-6">Related Training Programs</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {detail.relatedPrograms.map((rel) => (
                <Card key={rel.id} className="flex flex-col card-hover">
                  <CardHeader>
                    <Badge variant="neutral" className="w-fit mb-2">{rel.category}</Badge>
                    <CardTitle className="text-base">{rel.title}</CardTitle>
                    <CardDescription>{rel.shortDescription}</CardDescription>
                  </CardHeader>
                  <CardFooter className="mt-auto">
                    <Link to={`/programs/${rel.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400">
                      View Details <ArrowRight className="w-4 h-4" />
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
