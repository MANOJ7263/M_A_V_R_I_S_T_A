import { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Building2, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { apiRequest } from '@/services/apiClient'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

interface CollegeRow {
  id: string
  name: string
  code: string
  city: string
  state: string
  tpoName?: string | null
  tpoEmail?: string | null
  tpoPhone?: string | null
  mouStatus: string
}

export default function PortalCollegesPage() {
  const { hasPermission, hasRole } = useAuth()
  const { showToast } = useToast()
  const canManage = hasPermission('COLLEGE_MANAGE') || hasRole('ROLE_SUPER_ADMIN', 'ROLE_TRAINER')

  const [colleges, setColleges] = useState<CollegeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [city, setCity] = useState('')
  const [stateVal, setStateVal] = useState('')
  const [tpoName, setTpoName] = useState('')
  const [tpoEmail, setTpoEmail] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setColleges(await apiRequest<CollegeRow[]>('/portal/colleges'))
    } catch (err: any) {
      setError(err.message || 'Unable to load partner colleges.')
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
      await apiRequest('/portal/colleges', {
        method: 'POST',
        body: JSON.stringify({ name, code, city, state: stateVal, tpoName, tpoEmail }),
      })
      showToast('College Added', { variant: 'success' })
      setName('')
      setCode('')
      setCity('')
      setStateVal('')
      setTpoName('')
      setTpoEmail('')
      load()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  const updateStatus = async (id: string, mouStatus: string) => {
    try {
      await apiRequest(`/portal/colleges/${id}/mou-status`, {
        method: 'PATCH',
        body: JSON.stringify({ mouStatus }),
      })
      load()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  const archiveCollege = async (id: string) => {
    try {
      await apiRequest(`/portal/colleges/${id}`, { method: 'DELETE' })
      showToast('College Archived', { variant: 'success' })
      load()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  return (
    <>
      <Helmet>
        <title>Colleges Portal | Mavrista Portal</title>
      </Helmet>
      <DashboardShell
        title="Colleges Portal"
        subtitle="Manage partner colleges, TPO contacts, and MoU statuses"
        actions={
          <Button size="sm" variant="outline" onClick={load}>
            <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
          </Button>
        }
      >
        {loading ? (
          <LoadingState label="Loading partner colleges..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {canManage && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add Partner College</CardTitle>
                  <CardDescription>Register a new college and TPO contact.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreate} className="space-y-3">
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="College Name" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                    <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Short Code (e.g. PSG)" className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                      <input type="text" required value={stateVal} onChange={(e) => setStateVal(e.target.value)} placeholder="State" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                    </div>
                    <input type="text" value={tpoName} onChange={(e) => setTpoName(e.target.value)} placeholder="TPO Name (optional)" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                    <input type="email" value={tpoEmail} onChange={(e) => setTpoEmail(e.target.value)} placeholder="TPO Email (optional)" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950" />
                    <Button type="submit" className="w-full">
                      <Plus className="w-4 h-4 mr-1.5" /> Register College
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card className={canManage ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="w-4 h-4 text-teal-600" /> Partner Colleges ({colleges.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {colleges.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">No partner colleges registered yet.</p>
                ) : (
                  colleges.map((c) => (
                    <div key={c.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-teal-600">{c.code}</span>
                          <Badge variant={c.mouStatus === 'ACTIVE' ? 'success' : c.mouStatus === 'EXPIRED' ? 'danger' : 'warning'}>
                            MoU: {c.mouStatus}
                          </Badge>
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{c.name}</p>
                        <p className="text-xs text-slate-500">
                          {c.city}, {c.state} {c.tpoName ? `· TPO: ${c.tpoName}` : ''} {c.tpoEmail ? `(${c.tpoEmail})` : ''}
                        </p>
                      </div>
                      {canManage && (
                        <div className="flex items-center gap-2">
                          <select
                            value={c.mouStatus}
                            onChange={(e) => updateStatus(c.id, e.target.value)}
                            className="px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="EXPIRED">EXPIRED</option>
                          </select>
                          <Button size="sm" variant="danger" onClick={() => archiveCollege(c.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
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
