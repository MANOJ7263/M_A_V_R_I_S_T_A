import { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { CreditCard, Plus, RefreshCw } from 'lucide-react'
import { apiRequest } from '@/services/apiClient'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

interface PaymentRow {
  id: string
  studentEmail: string
  studentName: string
  batchName?: string | null
  amountInr: number
  currency: string
  gateway: string
  status: string
  purpose?: string | null
  createdAt: string
}

export default function PortalPaymentsPage() {
  const { hasPermission, hasRole } = useAuth()
  const { showToast } = useToast()
  const canManage = hasPermission('PAYMENT_MANAGE') || hasRole('ROLE_SUPER_ADMIN')

  const [rows, setRows] = useState<PaymentRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [studentEmail, setStudentEmail] = useState('')
  const [amountInr, setAmountInr] = useState('')
  const [purpose, setPurpose] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setRows(await apiRequest<PaymentRow[]>('/portal/payments'))
    } catch (err: any) {
      setError(err.message || 'Unable to load payment records.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await apiRequest('/portal/payments', {
        method: 'POST',
        body: JSON.stringify({ studentEmail, amountInr, purpose }),
      })
      showToast('Payment Record Created', { variant: 'success' })
      setStudentEmail('')
      setAmountInr('')
      setPurpose('')
      load()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  const updateStatus = async (id: string, status: string) => {
    try {
      await apiRequest(`/portal/payments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      load()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  return (
    <>
      <Helmet>
        <title>Payments &amp; Invoices | Mavrista Portal</title>
      </Helmet>
      <DashboardShell
        title="Payments & Invoices"
        subtitle="Track student fee transactions, invoices, and payment statuses"
        actions={
          <Button size="sm" variant="outline" onClick={load}>
            <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
          </Button>
        }
      >
        {loading ? (
          <LoadingState label="Loading payment transactions..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {canManage && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Record Invoice / Payment</CardTitle>
                  <CardDescription>Create a manual fee or certification invoice entry.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreate} className="space-y-3">
                    <input type="email" required value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} placeholder="Student email" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                    <input type="number" step="0.01" min="0" required value={amountInr} onChange={(e) => setAmountInr(e.target.value)} placeholder="Amount (INR)" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                    <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Purpose (e.g. Training Fee)" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                    <Button type="submit" className="w-full">
                      <Plus className="w-4 h-4 mr-1.5" /> Create Entry
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card className={canManage ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CreditCard className="w-4 h-4 text-teal-600" /> Transactions ({rows.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {rows.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">No payment transactions recorded yet.</p>
                ) : (
                  rows.map((p) => (
                    <div key={p.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">₹{p.amountInr}</span>
                          <Badge variant={p.status === 'PAID' ? 'success' : p.status === 'FAILED' ? 'danger' : 'warning'}>{p.status}</Badge>
                          <Badge variant="neutral">{p.gateway}</Badge>
                        </div>
                        <p className="text-xs text-slate-500">{p.studentName} ({p.studentEmail}) · {p.purpose || 'Fee'}</p>
                      </div>
                      {canManage && (
                        <select
                          value={p.status}
                          onChange={(e) => updateStatus(p.id, e.target.value)}
                          className="px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        >
                          <option value="CREATED">CREATED</option>
                          <option value="PAID">PAID</option>
                          <option value="FAILED">FAILED</option>
                          <option value="REFUNDED">REFUNDED</option>
                        </select>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </DashboardShell>
    </>
  )
}
