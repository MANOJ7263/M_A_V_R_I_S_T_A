import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  ListChecks,
  TrendingUp,
} from 'lucide-react'
import { studentPortalApi, type StudentDashboardSummary } from '@/services/studentPortalApi'
import { trainerManagerApi, type WebsiteAnnouncement } from '@/services/platformAdminApi'
import { courseEnrollmentApi, type CourseEnrollmentStatus } from '@/services/courseEnrollmentApi'
import { useToast } from '@/context/ToastContext'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentDashboardPage() {
  const { showToast } = useToast()
  const [data, setData] = useState<StudentDashboardSummary | null>(null)
  const [enrollment, setEnrollment] = useState<CourseEnrollmentStatus | null>(null)
  const [announcements, setAnnouncements] = useState<WebsiteAnnouncement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [summary, annList, activeEnroll] = await Promise.all([
        studentPortalApi.getDashboard(),
        trainerManagerApi.listPublicAnnouncements('STUDENTS').catch(() => []),
        courseEnrollmentApi.getActiveEnrollment().catch(() => null),
      ])
      setData(summary)
      setAnnouncements(annList)
      setEnrollment(activeEnroll)
    } catch (err: any) {
      setError(err.message || 'Unable to load student dashboard.')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleWithdrawCourse = async () => {
    if (!enrollment) return
    if (!confirm(`Withdraw from "${enrollment.courseTitle}" so you can enroll in another course?`)) return
    try {
      await courseEnrollmentApi.withdraw()
      showToast('Course Withdrawn', { description: 'You can now enroll in another course.', variant: 'success' })
      load()
    } catch (err: any) {
      showToast('Withdraw failed', { description: err.message, variant: 'error' })
    }
  }

  useEffect(() => {
    load()
  }, [load])

  const breakdownEntries = data ? Object.entries(data.statusBreakdown) : []
  const maxStatusCount = Math.max(1, ...breakdownEntries.map(([, v]) => v))

  return (
    <>
      <Helmet>
        <title>Student Dashboard | Mavrista</title>
      </Helmet>

      <StudentLayout title="Dashboard Overview" subtitle="Live progress across tasks, projects, and submissions">
        {loading ? (
          <LoadingState label="Computing live internship metrics..." />
        ) : error || !data ? (
          <ErrorState message={error || 'Dashboard unavailable'} onRetry={load} />
        ) : (
          <div className="space-y-6">
            {/* Active Enrolled Course & 5-Task Progress Plan */}
            {enrollment ? (
              <Card className="border-teal-200 dark:border-teal-800">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <Badge variant="success">ACTIVE COURSE (1 AT A TIME)</Badge>
                        <Badge variant="info">{enrollment.planLabel || `${enrollment.durationMonths}-Month Plan`}</Badge>
                        {enrollment.courseCategory && <Badge variant="neutral">{enrollment.courseCategory}</Badge>}
                      </div>
                      <CardTitle className="text-xl">{enrollment.courseTitle}</CardTitle>
                      <CardDescription>
                        {enrollment.approvedTasks}/{enrollment.totalTasks} tasks verified &amp; approved · {enrollment.submittedOrReviewTasks} awaiting trainer verification
                        {enrollment.targetEndDate ? ` · Target End: ${enrollment.targetEndDate}` : ''}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-2xl font-bold text-teal-600 dark:text-teal-400">{enrollment.progressPercent}%</span>
                      <Button size="sm" variant="outline" onClick={handleWithdrawCourse}>
                        Switch Course
                      </Button>
                    </div>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-3">
                    <div
                      className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300"
                      style={{ width: `${enrollment.progressPercent}%` }}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {enrollment.tasks.map((t, idx) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-bold text-teal-600">#{idx + 1}</span>
                          <Badge variant={t.taskType === 'CODESPACE_PROJECT' ? 'info' : 'neutral'}>
                            {t.taskType === 'CODESPACE_PROJECT' ? 'CODESPACE PROJECT' : 'NOTES & CODE EXERCISE'}
                          </Badge>
                          <Badge
                            variant={
                              t.status === 'APPROVED'
                                ? 'success'
                                : t.status === 'REVISION_REQUIRED' || t.status === 'REJECTED'
                                  ? 'danger'
                                  : t.status === 'SUBMITTED' || t.status === 'UNDER_REVIEW'
                                    ? 'warning'
                                    : 'neutral'
                            }
                          >
                            {t.status.replace(/_/g, ' ')}
                          </Badge>
                          {t.verificationPassed && <Badge variant="success">Checks Verified</Badge>}
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{t.title}</p>
                        {t.latestFeedback && (
                          <p className="text-xs text-slate-500">Trainer feedback: {t.latestFeedback}</p>
                        )}
                      </div>
                      <Link to={`/student/tasks/${t.id}`}>
                        <Button size="sm" variant={t.status === 'APPROVED' ? 'outline' : 'primary'}>
                          {t.taskType === 'CODESPACE_PROJECT' ? 'Open Codespace' : 'Open Task'} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-dashed border-2 border-teal-300 dark:border-teal-800 bg-teal-50/30 dark:bg-teal-950/20">
                <CardContent className="py-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-base font-bold text-slate-900 dark:text-white">No Active Course Enrolled</p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      Browse available courses and enroll in <strong>one course at a time</strong> to unlock your 5 structured tasks (notes, code completion &amp; project Codespace).
                    </p>
                  </div>
                  <Link to="/courses">
                    <Button variant="primary">
                      Browse &amp; Enroll in a Course <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {announcements.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Latest Trainer &amp; Platform Announcements</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {announcements.slice(0, 4).map((ann) => (
                    <div key={ann.id} className="p-3.5 rounded-xl border border-teal-200/70 dark:border-teal-800/60 bg-teal-50/50 dark:bg-teal-950/30 space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="info">{ann.category}</Badge>
                        {ann.pinned && <Badge variant="warning">Pinned</Badge>}
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{ann.title}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{ann.summary}</p>
                      {ann.ctaUrl && (
                        <Link to={ann.ctaUrl} className="text-xs font-semibold text-teal-600 hover:underline inline-flex items-center gap-1 pt-0.5">
                          {ann.ctaLabel || 'View details'} <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Program & Batch Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-5 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Application Status</p>
                  <div className="flex items-center justify-between">
                    <Badge variant={data.applicationStatus === 'ONBOARDED' || data.applicationStatus === 'COMPLETED' ? 'success' : 'info'}>
                      {data.applicationStatus.replace(/_/g, ' ')}
                    </Badge>
                    <Link to="/student/profile" className="text-xs text-teal-600 hover:underline">
                      Profile {data.profileCompletionPercent}%
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-5 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Internship Domain</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {data.internshipDomain || 'Not selected yet'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-5 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Assigned Batch</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {data.assignedBatchName || 'Unassigned'}
                  </p>
                  {data.assignedBatchCode && (
                    <p className="text-xs font-mono text-teal-600 dark:text-teal-400">{data.assignedBatchCode}</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Live KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {[
                { label: 'Assigned Tasks', val: data.totalAssignedTasks, icon: ListChecks, color: 'text-teal-600' },
                { label: 'Completed', val: data.completedTasks, icon: CheckCircle2, color: 'text-emerald-600' },
                { label: 'Pending', val: data.pendingTasks, icon: Clock, color: 'text-amber-500' },
                { label: 'Overdue', val: data.overdueTasks, icon: AlertTriangle, color: 'text-rose-600' },
                { label: 'Projects Done', val: `${data.projectsCompleted}/${data.projectsTotal}`, icon: FolderKanban, color: 'text-indigo-500' },
                { label: 'Approval Rate', val: `${data.submissionApprovalRate}%`, icon: TrendingUp, color: 'text-teal-600' },
              ].map((kpi) => {
                const Icon = kpi.icon
                return (
                  <Card key={kpi.label}>
                    <CardContent className="pt-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</span>
                        <Icon className={`w-4 h-4 ${kpi.color}`} />
                      </div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">{kpi.val}</p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Progress Tracking & Chart */}
            <div className="grid lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Task Progress Breakdown</CardTitle>
                      <CardDescription>Computed directly from your assigned tasks and evaluations</CardDescription>
                    </div>
                    <Badge variant="available">{data.completionPercentage}% Complete</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-600 dark:text-slate-300">Overall Task Completion</span>
                      <span className="font-bold text-teal-600">{data.completedTasks} / {data.totalAssignedTasks}</span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100 dark:bg-navy-950 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-500"
                        style={{ width: `${data.completionPercentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {breakdownEntries.map(([label, count]) => (
                      <div key={label} className="flex items-center gap-3 text-xs">
                        <span className="w-36 text-slate-500 dark:text-slate-400 shrink-0">
                          {label.replace(/_/g, ' ')}
                        </span>
                        <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-navy-950 overflow-hidden">
                          <div
                            className="h-full bg-teal-600 dark:bg-teal-400 rounded-full"
                            style={{ width: `${count === 0 ? 0 : Math.max(8, (count * 100) / maxStatusCount)}%` }}
                          />
                        </div>
                        <span className="w-6 text-right font-mono font-semibold">{count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-teal-600" />
                    <CardTitle>Quick Shortcuts</CardTitle>
                  </div>
                  <CardDescription>Jump directly to active deliverables</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  <Link to="/student/tasks" className="block">
                    <Button variant="primary" size="sm" className="w-full justify-between">
                      View Assigned Tasks ({data.totalAssignedTasks})
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/student/projects" className="block">
                    <Button variant="outline" size="sm" className="w-full justify-between">
                      My Projects ({data.projectsTotal})
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/student/feedback" className="block">
                    <Button variant="outline" size="sm" className="w-full justify-between">
                      Reviewer Feedback &amp; Marks
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/student/documents" className="block">
                    <Button variant="outline" size="sm" className="w-full justify-between">
                      Eligible Documents &amp; Certificates
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>

            {/* Timeline & Activity History */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Internship Timeline</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.timeline.length === 0 ? (
                    <p className="text-sm text-slate-500">No milestones recorded yet.</p>
                  ) : (
                    data.timeline.map((item, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                          <p className="text-xs text-slate-500">{item.subtitle}</p>
                        </div>
                        <Badge variant="neutral">{item.status}</Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity History</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.activityHistory.length === 0 ? (
                    <p className="text-sm text-slate-500">Activity appears here as you start tasks and upload work.</p>
                  ) : (
                    data.activityHistory.map((item, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-3 text-xs pb-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">{item.title}</p>
                          <p className="text-slate-500">{item.subtitle}</p>
                        </div>
                        <span className="text-slate-400 shrink-0">
                          {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ''}
                        </span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </StudentLayout>
    </>
  )
}
