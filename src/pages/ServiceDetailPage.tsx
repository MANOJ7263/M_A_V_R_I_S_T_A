import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Layers,
  PackageCheck,
  Send,
  Sparkles,
} from 'lucide-react'
import { servicesApi, type ServiceDetailPayload } from '@/services/servicesApi'
import { getServiceIcon } from '@/components/services/serviceIcons'
import { useToast } from '@/context/ToastContext'
import { Accordion } from '@/components/ui/Accordion'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/FormFields'
import { ErrorState, LoadingState } from '@/components/ui/States'

function splitLines(raw?: string | null): string[] {
  if (!raw) return []
  return raw.split('\n').map((l) => l.trim()).filter(Boolean)
}

export default function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { showToast } = useToast()
  const [detail, setDetail] = useState<ServiceDetailPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    companyName: '',
    requirements: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!slug) return
    setLoading(true)
    setError(null)
    try {
      const payload = await servicesApi.getPublicServiceBySlug(slug)
      setDetail(payload)
    } catch (err: any) {
      setError(err.message || 'Service not found.')
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    load()
    setSubmittedRef(null)
  }, [load])

  const service = detail?.service
  const benefits = useMemo(() => splitLines(service?.benefits), [service?.benefits])
  const features = useMemo(() => splitLines(service?.features), [service?.features])
  const deliverables = useMemo(
    () => (service?.deliverables ? service.deliverables.split(',').map((d) => d.trim()).filter(Boolean) : []),
    [service?.deliverables]
  )
  const technologies = useMemo(
    () => (service?.technologies ? service.technologies.split(',').map((t) => t.trim()).filter(Boolean) : []),
    [service?.technologies]
  )
  const processSteps = useMemo(
    () =>
      splitLines(service?.processSteps).map((line, i) => {
        const [title, ...rest] = line.split('|')
        return { step: `0${i + 1}`, title: title.trim(), desc: rest.join('|').trim() }
      }),
    [service?.processSteps]
  )
  const faqItems = useMemo(
    () =>
      splitLines(service?.faqs).map((line) => {
        const [question, ...rest] = line.split('|')
        return { question: question.trim(), answer: rest.join('|').trim() }
      }),
    [service?.faqs]
  )

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!service) return
    if (!form.clientName.trim() || !form.clientEmail.trim() || form.requirements.trim().length < 10) {
      showToast('Complete required inquiry fields', { variant: 'warning' })
      return
    }
    setSubmitting(true)
    try {
      const created = await servicesApi.submitInquiry({
        serviceId: service.id,
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail.trim(),
        clientPhone: form.clientPhone.trim() || undefined,
        companyName: form.companyName.trim() || undefined,
        requirements: form.requirements.trim(),
      })
      setSubmittedRef(created.inquiryNumber)
      setForm({ clientName: '', clientEmail: '', clientPhone: '', companyName: '', requirements: '' })
      showToast(`Inquiry submitted (${created.inquiryNumber})`, {
        description: 'We have logged your request and notified our engineering team.',
        variant: 'success',
      })
    } catch (err: any) {
      showToast('Submission failed', { description: err.message, variant: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 pt-32">
        <LoadingState label="Loading service blueprint..." />
      </div>
    )
  }

  if (error || !service) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 pt-32 px-4">
        <ErrorState message={error || 'Service not found.'} onRetry={load} />
      </div>
    )
  }

  const Icon = getServiceIcon(service.iconName, service.category)

  return (
    <>
      <Helmet>
        <title>{service.title} | IT Services — Mavrista Technologies</title>
        <meta name="description" content={service.summary} />
      </Helmet>

      {/* Hero / Title & Introduction */}
      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/services" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 hover:text-teal-200 mb-6">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to All IT Services
          </Link>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/30">
              <Icon className="w-6 h-6" />
            </div>
            <Badge variant="new" className="bg-teal-900 text-teal-300 border-teal-700">
              {service.category}
            </Badge>
            {service.startingPriceInr != null && (
              <Badge variant="neutral" className="bg-white/10 text-white border-white/20">
                Starting ₹{Number(service.startingPriceInr).toLocaleString('en-IN')}
              </Badge>
            )}
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">{service.title}</h1>
          <p className="text-slate-300 text-lg max-w-3xl leading-relaxed">{service.description}</p>
        </div>
      </section>

      <div className="bg-slate-50 dark:bg-navy-950 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Cols: Deep Service Specification */}
          <div className="lg:col-span-7 space-y-10">
            {service.problemStatement && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                    <AlertCircle className="w-5 h-5" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Problem Statement</span>
                  </div>
                  <CardTitle>Challenge We Solve</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{service.problemStatement}</p>
                </CardContent>
              </Card>
            )}

            <div className="grid sm:grid-cols-2 gap-6">
              {benefits.length > 0 && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                      <Sparkles className="w-4 h-4" />
                      <span className="text-xs font-semibold uppercase tracking-wider">Value</span>
                    </div>
                    <CardTitle className="text-base">Service Benefits</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {benefits.map((b) => (
                      <div key={b} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {features.length > 0 && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                      <Layers className="w-4 h-4" />
                      <span className="text-xs font-semibold uppercase tracking-wider">Capabilities</span>
                    </div>
                    <CardTitle className="text-base">Key Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {features.map((f) => (
                      <div key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            {processSteps.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                    <GitBranch className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Execution</span>
                  </div>
                  <CardTitle>Development Process</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {processSteps.map((step) => (
                    <div key={step.step} className="flex items-start gap-3">
                      <span className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-mono text-xs font-bold">
                        {step.step}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{step.title}</p>
                        {step.desc && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{step.desc}</p>}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div className="grid sm:grid-cols-2 gap-6">
              {technologies.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Technologies Used</CardTitle>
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

              {deliverables.length > 0 && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                      <PackageCheck className="w-4 h-4" />
                      <CardTitle className="text-base">Deliverables</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {deliverables.map((d) => (
                      <div key={d} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                        <span>{d}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            {faqItems.length > 0 && (
              <section aria-labelledby="service-faq-heading">
                <h2 id="service-faq-heading" className="text-2xl font-bold text-navy-900 dark:text-white mb-4">
                  Service FAQs
                </h2>
                <Accordion items={faqItems} />
              </section>
            )}
          </div>

          {/* Right 5 Cols: Inquiry Form */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <Card>
              <CardHeader>
                <CardTitle>Request Consultation for {service.title}</CardTitle>
                <CardDescription>
                  Submit your project brief to receive a reference number and acknowledgment email.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {submittedRef && (
                  <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/60 p-4 text-sm text-emerald-900 dark:text-emerald-200">
                    <p className="font-semibold">Inquiry Registered: {submittedRef}</p>
                    <p className="text-xs mt-1">Our engineering team has been notified and will follow up shortly.</p>
                  </div>
                )}
                <form onSubmit={handleInquirySubmit} className="space-y-3.5">
                  <Input
                    label="Full Name *"
                    value={form.clientName}
                    onChange={(e) => setForm((p) => ({ ...p, clientName: e.target.value }))}
                    required
                  />
                  <Input
                    label="Work Email *"
                    type="email"
                    value={form.clientEmail}
                    onChange={(e) => setForm((p) => ({ ...p, clientEmail: e.target.value }))}
                    required
                  />
                  <Input
                    label="Phone / WhatsApp"
                    value={form.clientPhone}
                    onChange={(e) => setForm((p) => ({ ...p, clientPhone: e.target.value }))}
                  />
                  <Input
                    label="Company / Organization"
                    value={form.companyName}
                    onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))}
                  />
                  <Textarea
                    label="Project Scope & Requirements *"
                    rows={4}
                    value={form.requirements}
                    onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
                    required
                  />
                  <Button type="submit" disabled={submitting} className="w-full">
                    <Send className="w-4 h-4" />
                    {submitting ? 'Submitting...' : 'Submit Consultation Request'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related Services */}
        {detail.relatedServices.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
            <h2 className="text-2xl font-bold text-navy-900 dark:text-white mb-6">Related IT Services</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {detail.relatedServices.map((rel) => {
                const RelIcon = getServiceIcon(rel.iconName, rel.category)
                return (
                  <Card key={rel.id} className="flex flex-col card-hover">
                    <CardHeader>
                      <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 w-fit mb-2">
                        <RelIcon className="w-5 h-5" />
                      </div>
                      <CardTitle className="text-base">{rel.title}</CardTitle>
                      <CardDescription>{rel.summary}</CardDescription>
                    </CardHeader>
                    <CardFooter className="mt-auto">
                      <Link to={`/services/${rel.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400">
                        View Details <ArrowRight className="w-4 h-4" />
                      </Link>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
