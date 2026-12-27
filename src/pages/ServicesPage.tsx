import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, Send } from 'lucide-react'
import {
  SERVICE_CATEGORIES,
  servicesApi,
  type ItServiceOffering,
} from '@/services/servicesApi'
import { getServiceIcon } from '@/components/services/serviceIcons'
import { useToast } from '@/context/ToastContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Input, Textarea } from '@/components/ui/FormFields'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

export default function ServicesPage() {
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [services, setServices] = useState<ItServiceOffering[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'ALL')

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'ALL')
  }, [searchParams])

  // Consultation modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [activeService, setActiveService] = useState<ItServiceOffering | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    companyName: '',
    requirements: '',
  })

  const loadServices = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await servicesApi.listPublicServices()
      setServices(data)
    } catch (err: any) {
      setError(err.message || 'Could not load IT service offerings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set(services.map((s) => s.category)))
    const combined = Array.from(new Set([...SERVICE_CATEGORIES, ...dynamic]))
    return ['ALL', ...combined]
  }, [services])

  const filtered = useMemo(() => {
    if (selectedCategory === 'ALL') return services
    return services.filter((s) => s.category.toLowerCase() === selectedCategory.toLowerCase())
  }, [services, selectedCategory])

  const selectCategory = (cat: string) => {
    setSelectedCategory(cat)
    if (cat === 'ALL') {
      setSearchParams({})
    } else {
      setSearchParams({ category: cat })
    }
  }

  const openInquiry = (service: ItServiceOffering | null) => {
    setActiveService(service)
    setFormErrors({})
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.clientName.trim()) errs.clientName = 'Please enter your name.'
    if (!form.clientEmail.trim() || !form.clientEmail.includes('@')) errs.clientEmail = 'Please enter a valid email.'
    if (form.requirements.trim().length < 10) {
      errs.requirements = 'Please describe your project requirements (at least 10 characters).'
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs)
      return
    }

    setSubmitting(true)
    setFormErrors({})
    try {
      const created = await servicesApi.submitInquiry({
        serviceId: activeService?.id,
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail.trim(),
        clientPhone: form.clientPhone.trim() || undefined,
        companyName: form.companyName.trim() || undefined,
        requirements: form.requirements.trim(),
      })
      showToast(`Consultation Request Received (${created.inquiryNumber})`, {
        description: 'We saved your inquiry and notified our engineering team.',
        variant: 'success',
      })
      setModalOpen(false)
      setForm({ clientName: '', clientEmail: '', clientPhone: '', companyName: '', requirements: '' })
    } catch (err: any) {
      if (err.fieldErrors) setFormErrors(err.fieldErrors)
      showToast('Could not submit inquiry', {
        description: err.message || 'Please check your input and try again.',
        variant: 'error',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>IT Services &amp; Software Engineering | Mavrista Technologies</title>
        <meta
          name="description"
          content="Explore Mavrista Technologies IT services: Website Development, Web & Mobile Apps, Enterprise Software, APIs, Database Design, Cloud, Deployment & Technical Support."
        />
      </Helmet>

      {/* Hero Header */}
      <section className="bg-navy-900 text-white pt-28 pb-16 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
              IT Services Management
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">
              Custom IT Services Built for Production
            </h1>
            <p className="text-slate-300 text-lg leading-relaxed">
              Full-cycle engineering across web platforms, mobile apps, enterprise software, APIs, databases, cloud infrastructure, and SLA technical support.
            </p>
          </div>
          <Button type="button" size="lg" onClick={() => openInquiry(null)} className="shrink-0">
            Request Consultation
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Catalog Section */}
      <section className="bg-slate-50 dark:bg-navy-950 min-h-[60vh] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => selectCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-white dark:bg-navy-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                {cat === 'ALL' ? 'All Services' : cat}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingState label="Loading IT service offerings..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadServices} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No IT services in this category yet"
              description="Try another category or request a custom engineering consultation."
              action={
                <Button type="button" onClick={() => openInquiry(null)}>
                  Request Consultation
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((service) => {
                const Icon = getServiceIcon(service.iconName, service.category)
                const techList = service.technologies
                  ? service.technologies.split(',').map((t) => t.trim()).filter(Boolean)
                  : []

                return (
                  <Card key={service.id} className="flex flex-col card-hover overflow-hidden">
                    {service.imageUrl && (
                      <img src={service.imageUrl} alt={service.title} className="w-full h-40 object-cover" />
                    )}
                    <CardHeader>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
                          <Icon className="w-5 h-5" />
                        </div>
                        <Badge variant="neutral">{service.category}</Badge>
                      </div>
                      <CardTitle>{service.title}</CardTitle>
                      <CardDescription>{service.summary}</CardDescription>
                    </CardHeader>

                    <CardContent className="flex-1 space-y-4">
                      {techList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {techList.slice(0, 5).map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-300 text-xs font-mono"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                      {service.startingPriceInr != null && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Starting from{' '}
                          <span className="font-bold text-slate-900 dark:text-white text-sm">
                            ₹{Number(service.startingPriceInr).toLocaleString('en-IN')}
                          </span>
                        </p>
                      )}
                    </CardContent>

                    <CardFooter className="flex-wrap gap-2">
                      <Link to={`/services/${service.slug}`} className="flex-1">
                        <Button type="button" variant="outline" size="sm" className="w-full">
                          View Details
                        </Button>
                      </Link>
                      <Button type="button" size="sm" onClick={() => openInquiry(service)} className="flex-1">
                        Request Consultation
                      </Button>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Consultation Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={activeService ? `Consultation: ${activeService.title}` : 'Request IT Consultation'}
        description="Share your requirements to receive a unique tracking number and team response."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="inq-name"
              label="Full Name *"
              value={form.clientName}
              onChange={(e) => setForm((p) => ({ ...p, clientName: e.target.value }))}
              error={formErrors.clientName}
              placeholder="Aarav Mehta"
              required
            />
            <Input
              id="inq-email"
              type="email"
              label="Work Email *"
              value={form.clientEmail}
              onChange={(e) => setForm((p) => ({ ...p, clientEmail: e.target.value }))}
              error={formErrors.clientEmail}
              placeholder="aarav@company.com"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="inq-phone"
              label="Phone / WhatsApp"
              value={form.clientPhone}
              onChange={(e) => setForm((p) => ({ ...p, clientPhone: e.target.value }))}
              placeholder="+91 98765 43210"
            />
            <Input
              id="inq-company"
              label="Company / Organization"
              value={form.companyName}
              onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))}
              placeholder="Acme Tech Pvt Ltd"
            />
          </div>
          <Textarea
            id="inq-requirements"
            label="Project Requirements *"
            rows={4}
            value={form.requirements}
            onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
            error={formErrors.requirements}
            placeholder="Describe your target features, timeline, and integrations..."
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={submitting}>
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Submitting...' : 'Submit Consultation'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
