import React, { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { HelpCircle, Send } from 'lucide-react'
import { studentPortalApi, type SupportTicketItem } from '@/services/studentPortalApi'
import { useToast } from '@/context/ToastContext'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/FormFields'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentSupportPage() {
  const { showToast } = useToast()
  const [tickets, setTickets] = useState<SupportTicketItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const [subject, setSubject] = useState('')
  const [category, setCategory] = useState('INTERNSHIP')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setTickets(await studentPortalApi.listSupportTickets())
    } catch (err: any) {
      setError(err.message || 'Unable to load support requests.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      const created = await studentPortalApi.createSupportTicket({ subject, category, message })
      setTickets((prev) => [created, ...prev])
      setSubject('')
      setMessage('')
      showToast(`Support ticket ${created.ticketNumber} created`, { variant: 'success' })
    } catch (err: any) {
      showToast('Failed to send', { description: err.message, variant: 'error' })
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Student Support | Mavrista</title>
      </Helmet>

      <StudentLayout title="Help & Coordinator Support" subtitle="Raise questions regarding batches, tasks, or certificates">
        <div className="grid lg:grid-cols-12 gap-6 max-w-5xl">
          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-teal-600" />
                <CardTitle>New Support Request</CardTitle>
              </div>
              <CardDescription>Notifies coordinators directly inside the portal.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-3">
                <Input label="Subject *" value={subject} onChange={(e) => setSubject(e.target.value)} required />
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                  >
                    <option value="INTERNSHIP">Internship &amp; Batch</option>
                    <option value="TECHNICAL">Technical Task Help</option>
                    <option value="DOCUMENTS">Documents &amp; Certificates</option>
                    <option value="ACCOUNT">Account Support</option>
                  </select>
                </div>
                <Textarea label="Message *" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required />
                <Button type="submit" size="sm" disabled={sending}>
                  <Send className="w-4 h-4" />
                  {sending ? 'Sending...' : 'Submit Ticket'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your Tickets ({tickets.length})</h2>
            {loading ? (
              <LoadingState label="Loading tickets..." />
            ) : error ? (
              <ErrorState message={error} onRetry={load} />
            ) : tickets.length === 0 ? (
              <EmptyState title="No support tickets" description="Need help with a task or cohort? Send a request on the left." />
            ) : (
              tickets.map((t) => (
                <Card key={t.id}>
                  <CardContent className="pt-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-teal-600">{t.ticketNumber}</span>
                      <div className="flex gap-1.5">
                        <Badge variant="neutral">{t.category}</Badge>
                        <Badge variant={t.status === 'RESOLVED' ? 'success' : 'info'}>{t.status}</Badge>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{t.subject}</p>
                    <p className="text-slate-600 dark:text-slate-300">{t.message}</p>
                    {t.adminReply && (
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                        <p className="font-semibold text-teal-600">Coordinator Reply:</p>
                        <p>{t.adminReply}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </StudentLayout>
    </>
  )
}
