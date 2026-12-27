import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { BarChart3, CheckCircle2, ClipboardList, RefreshCw, TrendingUp, Users } from 'lucide-react'
import { studentPortalApi, type TaskAnalytics } from '@/services/studentPortalApi'
import { trainerManagerApi, type StudentPerformance, type TrainerOverview } from '@/services/platformAdminApi'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

export default function PortalAnalyticsPage() {
  const [overview, setOverview] = useState<TrainerOverview | null>(null)
  const [taskStats, setTaskStats] = useState<TaskAnalytics | null>(null)
  const [students, setStudents] = useState<StudentPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [ov, ts, st] = await Promise.all([
        trainerManagerApi.getOverview().catch(() => null),
        studentPortalApi.getTaskAnalytics().catch(() => null),
        trainerManagerApi.getStudentPerformance().catch(() => []),
      ])
      setOverview(ov)
      setTaskStats(ts)
      setStudents(st)
    } catch (err: any) {
      setError(err.message || 'Unable to load analytics.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const priorityEntries = taskStats ? Object.entries(taskStats.tasksByPriority || {}) : []
  const maxPriority = Math.max(1, ...priorityEntries.map(([, v]) => v))
  const subEntries = taskStats ? Object.entries(taskStats.submissionsByStatus || {}) : []
  const maxSub = Math.max(1, ...subEntries.map(([, v]) => v))

  return (
    <>
      <Helmet>
        <title>Reports &amp; Analytics | Mavrista Portal</title>
      </Helmet>
      <DashboardShell
        title="Reports & Analytics"
        subtitle="Live database metrics across students, applications, tasks, and submissions"
        actions={
          <div className="flex items-center gap-2">
            <Link to="/portal/trainer">
              <Button size="sm" variant="outline">Open Trainer Hub</Button>
            </Link>
            <Button size="sm" variant="outline" onClick={load}>
              <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
            </Button>
          </div>
        }
      >
        {loading ? (
          <LoadingState label="Aggregating live platform reports..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-5 space-y-1">
                  <div className="flex items-center justify-between text-xs uppercase font-semibold text-slate-400">
                    <span>Students</span>
                    <Users className="w-4 h-4 text-teal-600" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{overview?.totalStudents ?? students.length}</p>
                  <p className="text-xs text-slate-500">{overview?.activeBatches ?? 0} active batches</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5 space-y-1">
                  <div className="flex items-center justify-between text-xs uppercase font-semibold text-slate-400">
                    <span>Avg Completion</span>
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{overview?.averageCompletionPercent ?? 0}%</p>
                  <p className="text-xs text-slate-500">{overview?.pendingApplications ?? 0} applications pending</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5 space-y-1">
                  <div className="flex items-center justify-between text-xs uppercase font-semibold text-slate-400">
                    <span>Submissions</span>
                    <ClipboardList className="w-4 h-4 text-indigo-600" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{taskStats?.totalSubmissions ?? 0}</p>
                  <p className="text-xs text-slate-500">{taskStats?.pendingReviews ?? 0} pending review</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5 space-y-1">
                  <div className="flex items-center justify-between text-xs uppercase font-semibold text-slate-400">
                    <span>Approval Rate</span>
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{taskStats?.approvalRatePercent ?? 0}%</p>
                  <p className="text-xs text-slate-500">Avg score: {taskStats?.averageScore ?? 0}</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BarChart3 className="w-4 h-4 text-teal-600" /> Tasks by Priority
                  </CardTitle>
                  <CardDescription>Distribution across all active assigned tasks.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {priorityEntries.length === 0 ? (
                    <p className="text-sm text-slate-500">No task records yet.</p>
                  ) : (
                    priorityEntries.map(([label, val]) => (
                      <div key={label} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span>{label}</span>
                          <span>{val}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-teal-600" style={{ width: `${(val / maxPriority) * 100}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BarChart3 className="w-4 h-4 text-indigo-600" /> Submissions by Status
                  </CardTitle>
                  <CardDescription>Live evaluation pipeline breakdown.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {subEntries.length === 0 ? (
                    <p className="text-sm text-slate-500">No submissions yet.</p>
                  ) : (
                    subEntries.map(([label, val]) => (
                      <div key={label} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span>{label.replace(/_/g, ' ')}</span>
                          <span>{val}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-indigo-600" style={{ width: `${(val / maxSub) * 100}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </DashboardShell>
    </>
  )
}
