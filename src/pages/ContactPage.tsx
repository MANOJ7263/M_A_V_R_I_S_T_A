import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Mail, MapPin, Send, ExternalLink } from 'lucide-react'
import { servicesApi } from '@/services/servicesApi'
import { useToast } from '@/context/ToastContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/FormFields'

export default function ContactPage() {
  const { showToast } = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    companyName: '',
    requirements: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.clientName.trim()) errs.clientName = 'Name is required.'
    if (!form.clientEmail.trim() || !form.clientEmail.includes('@')) errs.clientEmail = 'Valid email is required.'
    if (form.requirements.trim().length < 10) errs.requirements = 'Message must be at least 10 characters.'
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setSubmitting(true)
    setErrors({})
    try {
      await servicesApi.submitInquiry({
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail.trim(),
        clientPhone: form.clientPhone.trim() || undefined,
        companyName: form.companyName.trim() || undefined,
        requirements: form.requirements.trim(),
      })
      showToast('Message sent successfully!', {
        description: 'Our team has received your inquiry and will reply via email.',
        variant: 'success',
      })
      setForm({ clientName: '', clientEmail: '', clientPhone: '', companyName: '', requirements: '' })
    } catch (err: any) {
      if (err.fieldErrors) setErrors(err.fieldErrors)
      showToast('Failed to send message', { description: err.message, variant: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Contact Us | Mavrista Technologies</title>
        <meta name="description" content="Contact Mavrista Technologies for IT services, college partnerships, or internship inquiries." />
      </Helmet>

      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Get in Touch
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Contact Mavrista Technologies</h1>
          <p className="text-slate-300 text-lg">
            Start a software project, explore college internship partnerships, or reach our student support desk.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-navy-950 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-3 gap-8">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Official Channels</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Email</p>
                    <a href="mailto:mavristatechnologies@gmail.com" className="text-teal-600 dark:text-teal-400 hover:underline">
                      mavristatechnologies@gmail.com
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Operations</p>
                    <p>Remote-First Engineering &amp; Training Studio, India</p>
                  </div>
                </div>
                <a
                  href="https://www.linkedin.com/company/mavrista-technologies"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-teal-600 dark:text-teal-400 font-semibold hover:underline"
                >
                  LinkedIn Company Page <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </CardContent>
            </Card>
          </div>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Send an Inquiry</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    id="contact-name"
                    label="Full Name *"
                    value={form.clientName}
                    onChange={(e) => setForm((p) => ({ ...p, clientName: e.target.value }))}
                    error={errors.clientName}
                    required
                  />
                  <Input
                    id="contact-email"
                    type="email"
                    label="Email Address *"
                    value={form.clientEmail}
                    onChange={(e) => setForm((p) => ({ ...p, clientEmail: e.target.value }))}
                    error={errors.clientEmail}
                    required
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    id="contact-phone"
                    label="Phone / WhatsApp"
                    value={form.clientPhone}
                    onChange={(e) => setForm((p) => ({ ...p, clientPhone: e.target.value }))}
                  />
                  <Input
                    id="contact-org"
                    label="Company / College"
                    value={form.companyName}
                    onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))}
                  />
                </div>
                <Textarea
                  id="contact-msg"
                  label="How can we help? *"
                  rows={5}
                  value={form.requirements}
                  onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
                  error={errors.requirements}
                  required
                />
                <Button type="submit" disabled={submitting}>
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  )
}
