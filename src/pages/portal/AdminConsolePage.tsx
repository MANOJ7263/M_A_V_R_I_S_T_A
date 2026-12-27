import { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import {
  Activity,
  AlertOctagon,
  Bug,
  CheckCircle2,
  Cpu,
  Database,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import {
  platformAdminApi,
  type AppErrorLog,
  type SystemHealth,
  type TrainerSummary,
} from '@/services/platformAdminApi'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

type AdminTab = 'performance' | 'errors' | 'trainers'

export default function AdminConsolePage() {
  const { showToast } = useToast()
  const [tab, setTab] = useState<AdminTab>('performance')

  const [health, setHealth] = useState<SystemHealth | null>(null)
  const [errors, setErrors] = useState<AppErrorLog[]>([])
  const [trainers, setTrainers] = useState<TrainerSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Error monitor filters
  const [errStatus, setErrStatus] = useState('ALL')
  const [errSeverity, setErrSeverity] = useState('ALL')
  const [errSource, setErrSource] = useState('ALL')
  const [errSearch, setErrSearch] = useState('')
  const [expandedErrId, setExpandedErrId] = useState<string | null>(null)
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({})

  // Add Trainer form
  const [newUsername, setNewUsername] = useState('')
  const [newDisplayName, setNewDisplayName] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [creatingTrainer, setCreatingTrainer] = useState(false)

  // Reset Trainer Password modal/inline
  const [resetId, setResetId] = useState<string | null>(null)
  const [resetPassValue, setResetPassValue] = useState('')

  const loadAll = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const [h, errs, trs] = await Promise.all([
        platformAdminApi.getHealth(),
        platformAdminApi.listErrors({ status: errStatus, severity: errSeverity, source: errSource, search: errSearch, size: 50 }),
        platformAdminApi.listTrainers(),
      ])
      setHealth(h)
      setErrors(errs.content)
      setTrainers(trs)
    } catch (err: any) {
      setLoadError(err.message || 'Unable to load Admin Platform Console.')
    } finally {
      setLoading(false)
    }
  }, [errStatus, errSeverity, errSource, errSearch])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const handleErrorStatusChange = async (id: string, nextStatus: string) => {
    try {
      await platformAdminApi.updateErrorStatus(id, nextStatus, resolutionNotes[id] || '')
      showToast('Bug Log Updated', { description: `Marked as ${nextStatus}`, variant: 'success' })
      loadAll()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    }
  }

  const handleClearResolved = async () => {
    try {
      const res = await platformAdminApi.clearResolvedErrors()
      showToast('Cleared', { description: res.message, variant: 'success' })
      loadAll()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  const handleCreateTrainer = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreatingTrainer(true)
    try {
      await platformAdminApi.createTrainer({
        username: newUsername.trim(),
        displayName: newDisplayName.trim(),
        password: newPassword,
      })
      showToast('Trainer Added', { description: `${newUsername.trim()} is ready (OTP sent to master inbox on login).`, variant: 'success' })
      setNewUsername('')
      setNewDisplayName('')
      setNewPassword('')
      loadAll()
    } catch (err: any) {
      showToast('Could not add trainer', { description: err.message, variant: 'error' })
    } finally {
      setCreatingTrainer(false)
    }
  }

  const handleToggleTrainer = async (tr: TrainerSummary) => {
    try {
      await platformAdminApi.toggleTrainerStatus(tr.id, !tr.active)
      showToast(tr.active ? 'Trainer Disabled' : 'Trainer Enabled', { variant: 'success' })
      loadAll()
    } catch (err: any) {
      showToast('Action blocked', { description: err.message, variant: 'error' })
    }
  }

  const handleRemoveTrainer = async (tr: TrainerSummary) => {
    if (!confirm(`Remove Trainer ID "${tr.staffUsername}" permanently?`)) return
    try {
      await platformAdminApi.removeTrainer(tr.id)
      showToast('Trainer Removed', { variant: 'success' })
      loadAll()
    } catch (err: any) {
      showToast('Removal blocked', { description: err.message, variant: 'error' })
    }
  }

  const handleResetPassword = async (id: string) => {
    if (resetPassValue.length < 8) {
      showToast('Password too short', { description: 'Minimum 8 characters required.', variant: 'warning' })
      return
    }
    try {
      await platformAdminApi.resetTrainerPassword(id, resetPassValue)
      showToast('Password Updated', { variant: 'success' })
      setResetId(null)
      setResetPassValue('')
    } catch (err: any) {
      showToast('Reset failed', { description: err.message, variant: 'error' })
    }
  }

  const formatUptime = (secs: number) => {
    const h = Math.floor(secs / 3600)
    const m = Math.floor((secs % 3600) / 60)
    const s = secs % 60
    return `${h}h ${m}m ${s}s`
  }

  return (
    <>
      <Helmet>
        <title>Admin Platform Control &amp; Bug Monitor | Mavrista</title>
      </Helmet>

      <DashboardShell
        title="Admin Control Center"
        subtitle="System performance, live error & bug identification, and Trainer ID authorization"
        actions={
          <Button variant="outline" size="sm" onClick={loadAll}>
            <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh Telemetry
          </Button>
        }
      >
        {loading && !health ? (
          <LoadingState label="Collecting system telemetry & error alerts..." />
        ) : loadError && !health ? (
          <ErrorState message={loadError} onRetry={loadAll} />
        ) : (
          <div className="space-y-6">
            {/* Live Alert Banner if Open / Critical Errors exist */}
            {health && health.openErrorCount > 0 && (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-rose-800 dark:text-rose-200">
                      {health.openErrorCount} Active Error Alert{health.openErrorCount === 1 ? '' : 's'} ({health.criticalErrorCount} Critical)
                    </p>
                    <p className="text-xs text-rose-700 dark:text-rose-300">
                      Website runtime failures, API 5xx exceptions, or email dispatch errors were detected and captured below.
                    </p>
                  </div>
                </div>
                <Button variant="danger" size="sm" onClick={() => setTab('errors')}>
                  Inspect Bugs
                </Button>
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              {[
                { id: 'performance' as AdminTab, label: 'App Performance & Health', icon: Activity },
                { id: 'errors' as AdminTab, label: `Error Alerts & Bug Identifier (${health?.openErrorCount ?? 0})`, icon: Bug },
                { id: 'trainers' as AdminTab, label: `Trainer Authorization (${trainers.length})`, icon: Users },
              ].map((t) => {
                const Icon = t.icon
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      tab === t.id
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </button>
                )
              })}
            </div>

            {tab === 'performance' && health && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-5 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-semibold">
                        <span>Database &amp; Pool</span>
                        <Database className="w-4 h-4 text-teal-600" />
                      </div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">{health.databaseStatus}</p>
                      <p className="text-xs text-slate-500">
                        Active {health.dbPoolActive} · Idle {health.dbPoolIdle} · Total Users {health.totalUsers}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-5 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-semibold">
                        <span>JVM Heap Memory</span>
                        <Cpu className="w-4 h-4 text-indigo-600" />
                      </div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {health.usedMemoryMb} / {health.maxMemoryMb} MB
                      </p>
                      <p className="text-xs text-slate-500">
                        {health.availableProcessors} vCPUs · {health.activeThreads} Live Threads
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-5 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-semibold">
                        <span>API Latency (Avg / P95)</span>
                        <Server className="w-4 h-4 text-emerald-600" />
                      </div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {health.avgLatencyMs}ms / {health.p95LatencyMs}ms
                      </p>
                      <p className="text-xs text-slate-500">
                        {health.totalApiRequests} Total API Calls · Uptime {formatUptime(health.uptimeSeconds)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-5 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-semibold">
                        <span>HTTP Errors</span>
                        <AlertOctagon className="w-4 h-4 text-rose-600" />
                      </div>
                      <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                        {health.serverErrors5xx} <span className="text-sm font-medium text-slate-400">(5xx)</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        4xx Responses: {health.clientErrors4xx} · Open Bugs: {health.openErrorCount}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Slow (&ge;400ms) or Failing (5xx) API Endpoints</CardTitle>
                    <CardDescription>Real-time endpoint diagnostics captured across active sessions.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {health.slowOrFailedRequests.length === 0 ? (
                      <p className="text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> All recorded API endpoints are operating within healthy latency thresholds.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[11px]">
                            <tr>
                              <th className="py-2 pr-4">Method</th>
                              <th className="py-2 pr-4">Path</th>
                              <th className="py-2 pr-4">Status</th>
                              <th className="py-2 pr-4">Latency</th>
                              <th className="py-2">Timestamp</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {health.slowOrFailedRequests.map((s, idx) => (
                              <tr key={idx}>
                                <td className="py-2 pr-4 font-mono font-bold">{s.method}</td>
                                <td className="py-2 pr-4 font-mono">{s.path}</td>
                                <td className="py-2 pr-4">
                                  <Badge variant={s.status >= 500 ? 'danger' : 'warning'}>{s.status}</Badge>
                                </td>
                                <td className="py-2 pr-4">{s.durationMs} ms</td>
                                <td className="py-2 text-slate-500">{new Date(s.timestamp).toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {tab === 'errors' && (
              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-5 flex flex-wrap items-center gap-3 justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          value={errSearch}
                          onChange={(e) => setErrSearch(e.target.value)}
                          placeholder="Search endpoint or bug message..."
                          className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                      </div>
                      <select
                        value={errStatus}
                        onChange={(e) => setErrStatus(e.target.value)}
                        className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                      >
                        <option value="ALL">All Statuses</option>
                        <option value="OPEN">Open</option>
                        <option value="INVESTIGATING">Investigating</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                      <select
                        value={errSeverity}
                        onChange={(e) => setErrSeverity(e.target.value)}
                        className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                      >
                        <option value="ALL">All Severities</option>
                        <option value="CRITICAL">Critical</option>
                        <option value="ERROR">Error</option>
                        <option value="WARNING">Warning</option>
                      </select>
                      <select
                        value={errSource}
                        onChange={(e) => setErrSource(e.target.value)}
                        className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                      >
                        <option value="ALL">All Sources</option>
                        <option value="BACKEND">Backend API</option>
                        <option value="FRONTEND">Frontend UI</option>
                        <option value="MAIL">Mail Dispatch</option>
                      </select>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleClearResolved}>
                      Clear Resolved Bugs
                    </Button>
                  </CardContent>
                </Card>

                {errors.length === 0 ? (
                  <Card>
                    <CardContent className="py-10 text-center text-sm text-slate-500">
                      No matching application errors or website bugs found.
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {errors.map((errItem) => (
                      <Card key={errItem.id}>
                        <CardContent className="pt-5 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant={errItem.severity === 'CRITICAL' ? 'danger' : errItem.severity === 'ERROR' ? 'warning' : 'neutral'}>
                                  {errItem.severity}
                                </Badge>
                                <Badge variant="info">{errItem.source}</Badge>
                                <Badge variant={errItem.status === 'RESOLVED' ? 'success' : errItem.status === 'INVESTIGATING' ? 'warning' : 'danger'}>
                                  {errItem.status}
                                </Badge>
                                <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                                  {errItem.httpMethod ? `${errItem.httpMethod} ` : ''}{errItem.endpoint}
                                </span>
                                <Badge variant="neutral">x{errItem.occurrenceCount}</Badge>
                              </div>
                              <p className="text-sm font-semibold text-slate-900 dark:text-white">{errItem.message}</p>
                              <p className="text-xs text-slate-500">
                                {errItem.exceptionType || 'RuntimeError'} · User: {errItem.userEmail || 'anonymous'} · Last seen: {new Date(errItem.lastSeenAt).toLocaleString()}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setExpandedErrId(expandedErrId === errItem.id ? null : errItem.id)}
                              >
                                {expandedErrId === errItem.id ? 'Hide Trace' : 'Inspect Trace'}
                              </Button>
                              {errItem.status !== 'INVESTIGATING' && errItem.status !== 'RESOLVED' && (
                                <Button size="sm" variant="outline" onClick={() => handleErrorStatusChange(errItem.id, 'INVESTIGATING')}>
                                  Investigate
                                </Button>
                              )}
                              {errItem.status !== 'RESOLVED' && (
                                <Button size="sm" variant="primary" onClick={() => handleErrorStatusChange(errItem.id, 'RESOLVED')}>
                                  Mark Resolved
                                </Button>
                              )}
                            </div>
                          </div>

                          {expandedErrId === errItem.id && (
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                              <input
                                type="text"
                                placeholder="Add bug resolution or root-cause note..."
                                value={resolutionNotes[errItem.id] ?? errItem.resolutionNote ?? ''}
                                onChange={(e) => setResolutionNotes((prev) => ({ ...prev, [errItem.id]: e.target.value }))}
                                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                              />
                              {errItem.stackTrace && (
                                <pre className="p-3 rounded-lg bg-slate-950 text-rose-200 text-[11px] font-mono overflow-x-auto max-h-56">
                                  {errItem.stackTrace}
                                </pre>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'trainers' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Add New Trainer Card */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                      <UserPlus className="w-5 h-5" />
                      <CardTitle>Add Trainer ID</CardTitle>
                    </div>
                    <CardDescription>
                      Only static accounts and Trainers authorized here can access staff portals (OTP always sent to manojraj7263@gmail.com).
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateTrainer} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Trainer Username / ID</label>
                        <input
                          type="text"
                          required
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          placeholder="e.g. M@v|$T@#TR/03"
                          className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Display Name</label>
                        <input
                          type="text"
                          required
                          value={newDisplayName}
                          onChange={(e) => setNewDisplayName(e.target.value)}
                          placeholder="Trainer Manager 3"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Password (min 8 chars)</label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Strong password"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                      </div>
                      <Button type="submit" disabled={creatingTrainer} className="w-full">
                        <Plus className="w-4 h-4 mr-1.5" />
                        {creatingTrainer ? 'Adding Trainer...' : 'Authorize Trainer ID'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                {/* Authorized Admin & Trainer Accounts Roster */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                      <UserCheck className="w-5 h-5" />
                      <CardTitle>Authorized Staff Accounts</CardTitle>
                    </div>
                    <CardDescription>
                      Manage active Trainer IDs, reset passwords, or revoke non-static Trainer accounts.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {trainers.map((tr) => {
                      const isSuperAdmin = tr.roles.includes('ROLE_SUPER_ADMIN')
                      return (
                        <div
                          key={tr.id}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                                  {tr.staffUsername || tr.email}
                                </span>
                                <Badge variant={isSuperAdmin ? 'info' : 'neutral'}>
                                  {isSuperAdmin ? 'ADMIN' : 'TRAINER'}
                                </Badge>
                                {tr.staticAccount && <Badge variant="warning">STATIC ACCOUNT</Badge>}
                                <Badge variant={tr.active ? 'success' : 'danger'}>
                                  {tr.active ? 'ACTIVE' : 'DISABLED'}
                                </Badge>
                              </div>
                              <p className="text-xs text-slate-500 mt-1">
                                {tr.firstName} {tr.lastName} · Internal Key: {tr.email}
                              </p>
                            </div>

                            {!isSuperAdmin && (
                              <div className="flex flex-wrap items-center gap-2">
                                <Button size="sm" variant="outline" onClick={() => handleToggleTrainer(tr)}>
                                  {tr.active ? 'Disable' : 'Enable'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setResetId(resetId === tr.id ? null : tr.id)
                                    setResetPassValue('')
                                  }}
                                >
                                  <KeyRound className="w-3.5 h-3.5 mr-1" /> Reset Password
                                </Button>
                                {!tr.staticAccount && (
                                  <Button size="sm" variant="danger" onClick={() => handleRemoveTrainer(tr)}>
                                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
                                  </Button>
                                )}
                              </div>
                            )}
                          </div>

                          {resetId === tr.id && (
                            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                              <input
                                type="password"
                                minLength={8}
                                value={resetPassValue}
                                onChange={(e) => setResetPassValue(e.target.value)}
                                placeholder="Enter new password (min 8 chars)"
                                className="flex-1 min-w-[200px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900"
                              />
                              <Button size="sm" onClick={() => handleResetPassword(tr.id)}>
                                Save Password
                              </Button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}
      </DashboardShell>
    </>
  )
}
