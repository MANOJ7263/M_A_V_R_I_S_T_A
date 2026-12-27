import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  CheckCircle2,
  ClipboardCheck,
  FolderKanban,
  Layers,
  Mail,
  Megaphone,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Send,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react'
import {
  trainerManagerApi,
  type DirectMailLog,
  type StudentPerformance,
  type TrainerOverview,
  type WebsiteAnnouncement,
} from '@/services/platformAdminApi'
import { applicationCenterApi, type AdminApplicationResponse } from '@/services/applicationCenterApi'
import { studentPortalApi } from '@/services/studentPortalApi'
import {
  courseEnrollmentApi,
  type CodespaceNode,
  type SubmissionSnapshot,
  type TrainerEnrollmentTrack,
  type VerificationReport,
} from '@/services/courseEnrollmentApi'
import { CodespaceEditor } from '@/components/CodespaceEditor'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

type TrainerTab = 'performance' | 'courses' | 'approvals' | 'website' | 'mail'

export default function TrainerDashboardPage() {
  const { showToast } = useToast()
  const [tab, setTab] = useState<TrainerTab>('performance')

  const [overview, setOverview] = useState<TrainerOverview | null>(null)
  const [performances, setPerformances] = useState<StudentPerformance[]>([])
  const [enrollments, setEnrollments] = useState<TrainerEnrollmentTrack[]>([])
  const [inspectSnapshot, setInspectSnapshot] = useState<SubmissionSnapshot | null>(null)
  const [evalScore, setEvalScore] = useState('90')
  const [evalFeedback, setEvalFeedback] = useState('')
  const [batches, setBatches] = useState<Array<{ id: string; batchCode: string; name: string }>>([])
  const [applications, setApplications] = useState<AdminApplicationResponse[]>([])
  const [announcements, setAnnouncements] = useState<WebsiteAnnouncement[]>([])
  const [mailLogs, setMailLogs] = useState<DirectMailLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Performance filters
  const [searchPerf, setSearchPerf] = useState('')
  const [batchFilter, setBatchFilter] = useState('ALL')

  // Website announcement form
  const [annTitle, setAnnTitle] = useState('')
  const [annSummary, setAnnSummary] = useState('')
  const [annContent, setAnnContent] = useState('')
  const [annCategory, setAnnCategory] = useState('UPDATE')
  const [annAudience, setAnnAudience] = useState('ALL')
  const [annCtaLabel, setAnnCtaLabel] = useState('')
  const [annCtaUrl, setAnnCtaUrl] = useState('')
  const [annPinned, setAnnPinned] = useState(false)
  const [savingAnn, setSavingAnn] = useState(false)

  // Direct mail composer
  const [mailTarget, setMailTarget] = useState<'INDIVIDUAL' | 'BATCH' | 'ALL_STUDENTS'>('INDIVIDUAL')
  const [mailEmail, setMailEmail] = useState('')
  const [mailBatchId, setMailBatchId] = useState('')
  const [mailSubject, setMailSubject] = useState('')
  const [mailBody, setMailBody] = useState('')
  const [sendingMail, setSendingMail] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [ov, perf, enrollList, bt, apps, anns, logs] = await Promise.all([
        trainerManagerApi.getOverview(),
        trainerManagerApi.getStudentPerformance(searchPerf, batchFilter),
        courseEnrollmentApi.listTrainerEnrollments().catch(() => []),
        studentPortalApi.listAdminBatchesForStudents(),
        applicationCenterApi.listAdminApplications({ page: 0, size: 30 }),
        trainerManagerApi.listAnnouncements(),
        trainerManagerApi.listMailLogs(0, 20),
      ])
      setOverview(ov)
      setPerformances(perf)
      setEnrollments(enrollList)
      setBatches(bt)
      setApplications(apps.content)
      setAnnouncements(anns)
      setMailLogs(logs.content)
    } catch (err: any) {
      setError(err.message || 'Unable to load Trainer Manager Dashboard.')
    } finally {
      setLoading(false)
    }
  }, [searchPerf, batchFilter])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const handleApplicationDecision = async (app: AdminApplicationResponse, status: 'SHORTLISTED' | 'APPROVED' | 'REJECTED') => {
    try {
      await applicationCenterApi.updateStatus(
        app.id,
        status,
        `Updated to ${status} via Trainer Manager Dashboard`,
        true
      )
      showToast('Application Updated', { description: `${app.fullName} marked ${status}`, variant: 'success' })
      loadAll()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    }
  }

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingAnn(true)
    try {
      await trainerManagerApi.createAnnouncement({
        title: annTitle,
        summary: annSummary,
        content: annContent,
        category: annCategory,
        audience: annAudience,
        ctaLabel: annCtaLabel || undefined,
        ctaUrl: annCtaUrl || undefined,
        pinned: annPinned,
        active: true,
      })
      showToast('Website Information Published', { description: 'Live on website updates & student feed.', variant: 'success' })
      setAnnTitle('')
      setAnnSummary('')
      setAnnContent('')
      setAnnCtaLabel('')
      setAnnCtaUrl('')
      setAnnPinned(false)
      loadAll()
    } catch (err: any) {
      showToast('Publish failed', { description: err.message, variant: 'error' })
    } finally {
      setSavingAnn(false)
    }
  }

  const handleToggleAnnouncement = async (a: WebsiteAnnouncement) => {
    try {
      await trainerManagerApi.updateAnnouncement(a.id, { active: !a.active })
      loadAll()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      await trainerManagerApi.deleteAnnouncement(id)
      showToast('Removed', { variant: 'success' })
      loadAll()
    } catch (err: any) {
      showToast('Delete failed', { description: err.message, variant: 'error' })
    }
  }

  const handleSendDirectMail = async (e: React.FormEvent) => {
    e.preventDefault()
    setSendingMail(true)
    try {
      const res = await trainerManagerApi.sendDirectMail({
        targetType: mailTarget,
        recipientEmail: mailTarget === 'INDIVIDUAL' ? mailEmail : undefined,
        batchId: mailTarget === 'BATCH' ? mailBatchId : undefined,
        subject: mailSubject,
        body: mailBody,
      })
      showToast('Student Mail Dispatched', {
        description: `Sent to ${res.deliveredCount}/${res.recipientsTargeted} recipients (${res.deliveryStatus}).`,
        variant: 'success',
      })
      setMailSubject('')
      setMailBody('')
      loadAll()
    } catch (err: any) {
      showToast('Mail failed', { description: err.message, variant: 'error' })
    } finally {
      setSendingMail(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Trainer Manager Dashboard | Mavrista</title>
      </Helmet>

      <DashboardShell
        title="Trainer Manager Dashboard"
        subtitle="Manage students, internship approvals, performance tracking, website updates, and direct student mail"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/portal/students">
              <Button variant="outline" size="sm">Manage Students</Button>
            </Link>
            <Link to="/portal/projects">
              <Button variant="outline" size="sm">Tasks &amp; Reviews</Button>
            </Link>
            <Button variant="outline" size="sm" onClick={loadAll}>
              <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
            </Button>
          </div>
        }
      >
        {loading && !overview ? (
          <LoadingState label="Loading Trainer Manager workspace..." />
        ) : error && !overview ? (
          <ErrorState message={error} onRetry={loadAll} />
        ) : (
          <div className="space-y-6">
            {/* Live Manager KPI Cards */}
            {overview && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-5 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
                      <span>Managed Students</span>
                      <Users className="w-4 h-4 text-teal-600" />
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{overview.totalStudents}</p>
                    <p className="text-xs text-slate-500">{overview.activeBatches} Active Internship Batches</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-5 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
                      <span>Internship Approvals</span>
                      <ClipboardCheck className="w-4 h-4 text-amber-600" />
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{overview.pendingApplications}</p>
                    <p className="text-xs text-slate-500">Applications awaiting review/approval</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-5 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
                      <span>Student Performance</span>
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{overview.averageCompletionPercent}%</p>
                    <p className="text-xs text-slate-500">
                      {overview.pendingSubmissions} Submissions pending · {overview.approvedSubmissions} Approved
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-5 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
                      <span>Website Updates &amp; Mail</span>
                      <Megaphone className="w-4 h-4 text-indigo-600" />
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {overview.publishedAnnouncements} <span className="text-xs font-normal text-slate-400">posts</span> / {overview.directMailsSent} <span className="text-xs font-normal text-slate-400">mails</span>
                    </p>
                    <p className="text-xs text-slate-500">Live website notices &amp; direct mail logs</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              {[
                { id: 'performance' as TrainerTab, label: 'Student Performance & Roster', icon: TrendingUp },
                { id: 'courses' as TrainerTab, label: `Course Progress & Verification (${enrollments.length})`, icon: Layers },
                { id: 'approvals' as TrainerTab, label: `Internship Approvals (${overview?.pendingApplications ?? 0})`, icon: ClipboardCheck },
                { id: 'website' as TrainerTab, label: 'Website Updates & CMS', icon: Megaphone },
                { id: 'mail' as TrainerTab, label: 'Direct Mail to Students', icon: Mail },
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

            {tab === 'performance' && (
              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          value={searchPerf}
                          onChange={(e) => setSearchPerf(e.target.value)}
                          placeholder="Search student name, ID, domain..."
                          className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                      </div>
                      <select
                        value={batchFilter}
                        onChange={(e) => setBatchFilter(e.target.value)}
                        className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                      >
                        <option value="ALL">All Batches</option>
                        {batches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.batchCode} — {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link to="/portal/students">
                        <Button size="sm" variant="outline">Edit Student Profiles &amp; Batches</Button>
                      </Link>
                      <Link to="/portal/projects">
                        <Button size="sm">Evaluate Task Submissions</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-5 overflow-x-auto">
                    {performances.length === 0 ? (
                      <p className="text-sm text-slate-500 py-6 text-center">No matching student records found.</p>
                    ) : (
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[11px]">
                          <tr>
                            <th className="py-2 pr-4">Student</th>
                            <th className="py-2 pr-4">Domain &amp; Batch</th>
                            <th className="py-2 pr-4">Status</th>
                            <th className="py-2 pr-4">Tasks Progress</th>
                            <th className="py-2 pr-4">Avg Score</th>
                            <th className="py-2">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {performances.map((sp) => (
                            <tr key={sp.profileId}>
                              <td className="py-3 pr-4">
                                <p className="font-semibold text-slate-900 dark:text-white">{sp.fullName}</p>
                                <p className="text-xs text-slate-500">{sp.email} · {sp.studentCode}</p>
                              </td>
                              <td className="py-3 pr-4">
                                <p className="font-medium">{sp.internshipDomain || 'Unassigned'}</p>
                                <p className="text-xs text-slate-500">{sp.batchCode || 'No batch'}</p>
                              </td>
                              <td className="py-3 pr-4">
                                <Badge variant={sp.applicationStatus === 'APPROVED' || sp.applicationStatus === 'ONBOARDED' ? 'success' : 'info'}>
                                  {sp.applicationStatus || 'PENDING'}
                                </Badge>
                              </td>
                              <td className="py-3 pr-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-24 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                                    <div className="h-full bg-teal-600" style={{ width: `${sp.completionPercent}%` }} />
                                  </div>
                                  <span className="font-semibold">{sp.completionPercent}%</span>
                                </div>
                                <p className="text-[11px] text-slate-500">
                                  {sp.completedTasks}/{sp.totalTasks} done {sp.overdueTasks > 0 ? `· ${sp.overdueTasks} overdue` : ''}
                                </p>
                              </td>
                              <td className="py-3 pr-4 font-semibold">{sp.averageScore}%</td>
                              <td className="py-3">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setMailTarget('INDIVIDUAL')
                                    setMailEmail(sp.email)
                                    setTab('mail')
                                  }}
                                >
                                  <Mail className="w-3.5 h-3.5 mr-1" /> Mail
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {tab === 'courses' && (
              <div className="space-y-4">
                {inspectSnapshot && (
                  <Card className="border-indigo-300 dark:border-indigo-700">
                    <CardHeader className="pb-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <CardTitle className="text-base">
                            Verify Submission v{inspectSnapshot.versionNumber}: {inspectSnapshot.taskTitle}
                          </CardTitle>
                          <CardDescription>
                            Student: {inspectSnapshot.studentName} ({inspectSnapshot.studentEmail}) · Status: {inspectSnapshot.status}
                          </CardDescription>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => setInspectSnapshot(null)}>
                          Close Inspector
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {inspectSnapshot.verificationProofJson && (() => {
                        try {
                          const proof: VerificationReport = JSON.parse(inspectSnapshot.verificationProofJson)
                          return (
                            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs space-y-1">
                              <p className="font-bold text-emerald-800 dark:text-emerald-200">
                                Automated Verification Proof: {proof.passedCount}/{proof.totalChecks} checks passed
                              </p>
                              {proof.checks.map((c, i) => (
                                <p key={i} className="text-slate-700 dark:text-slate-300">
                                  {c.passed ? '✓' : '✗'} <strong>{c.label}:</strong> {c.detail}
                                </p>
                              ))}
                            </div>
                          )
                        } catch {
                          return null
                        }
                      })()}

                      {inspectSnapshot.quizAnswersJson && (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold uppercase text-slate-400">Student Test / Notes Answers</p>
                          <pre className="p-3 rounded-lg bg-slate-100 dark:bg-navy-950 text-xs whitespace-pre-wrap">
                            {inspectSnapshot.quizAnswersJson}
                          </pre>
                        </div>
                      )}

                      {inspectSnapshot.codeCompletion && (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold uppercase text-slate-400">Code Completion Snapshot</p>
                          <pre className="p-3 rounded-lg bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto">
                            {inspectSnapshot.codeCompletion}
                          </pre>
                        </div>
                      )}

                      {inspectSnapshot.codespaceJson && (() => {
                        try {
                          const nodes: CodespaceNode[] = JSON.parse(inspectSnapshot.codespaceJson)
                          if (!Array.isArray(nodes) || nodes.length === 0) return null
                          return (
                            <div className="space-y-1">
                              <p className="text-xs font-semibold uppercase text-slate-400">Submitted Codespace Files &amp; Folders</p>
                              <CodespaceEditor nodes={nodes} readOnly />
                            </div>
                          )
                        } catch {
                          return null
                        }
                      })()}

                      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={evalScore}
                          onChange={(e) => setEvalScore(e.target.value)}
                          placeholder="Score"
                          className="w-24 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                        <input
                          type="text"
                          value={evalFeedback}
                          onChange={(e) => setEvalFeedback(e.target.value)}
                          placeholder="Verification feedback for student..."
                          className="flex-1 min-w-[220px] px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={async () => {
                            try {
                              await studentPortalApi.evaluateSubmission(inspectSnapshot.submissionId, {
                                status: 'APPROVED',
                                score: Number(evalScore) || 100,
                                feedback: evalFeedback || 'Verified and approved.',
                              })
                              showToast('Task Approved!', { description: 'Student course progress updated.', variant: 'success' })
                              setInspectSnapshot(null)
                              setEvalFeedback('')
                              loadAll()
                            } catch (err: any) {
                              showToast('Failed', { description: err.message, variant: 'error' })
                            }
                          }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve &amp; Boost Progress
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={async () => {
                            try {
                              await studentPortalApi.evaluateSubmission(inspectSnapshot.submissionId, {
                                status: 'REVISION_REQUIRED',
                                feedback: evalFeedback || 'Please revise and re-submit.',
                              })
                              showToast('Revision Requested', { variant: 'success' })
                              setInspectSnapshot(null)
                              setEvalFeedback('')
                              loadAll()
                            } catch (err: any) {
                              showToast('Failed', { description: err.message, variant: 'error' })
                            }
                          }}
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1" /> Request Revision
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {enrollments.length === 0 ? (
                  <Card><CardContent className="py-10 text-center text-sm text-slate-500">No students enrolled in a course yet.</CardContent></Card>
                ) : (
                  enrollments.map((en) => (
                    <Card key={en.enrollmentId}>
                      <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 dark:text-white">{en.studentName}</span>
                              <span className="text-xs text-slate-500">({en.studentEmail})</span>
                              <Badge variant={en.status === 'COMPLETED' ? 'success' : 'info'}>{en.status}</Badge>
                            </div>
                            <CardDescription>
                              Course: <strong>{en.courseTitle}</strong> · {en.planLabel || `${en.durationMonths}-Month Plan`}
                              {en.targetEndDate ? ` (Target: ${en.targetEndDate})` : ''} · {en.approvedTasks}/{en.totalTasks} approved · {en.submittedTasks} awaiting review
                            </CardDescription>
                          </div>
                          <span className="text-xl font-bold text-teal-600">{en.progressPercent}%</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-2">
                          <div className="h-full bg-teal-600" style={{ width: `${en.progressPercent}%` }} />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {en.tasks.map((t, idx) => (
                          <div key={t.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-bold text-teal-600">#{idx + 1}</span>
                              <span className="font-semibold text-slate-900 dark:text-white">{t.title}</span>
                              <Badge variant={t.status === 'APPROVED' ? 'success' : t.status === 'SUBMITTED' ? 'warning' : 'neutral'}>
                                {t.status.replace(/_/g, ' ')}
                              </Badge>
                              {t.verificationPassed && <Badge variant="success">Auto-Verified</Badge>}
                            </div>
                            {t.latestSubmissionId ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={async () => {
                                  try {
                                    const snap = await courseEnrollmentApi.getSubmissionSnapshot(t.latestSubmissionId!)
                                    setInspectSnapshot(snap)
                                    setEvalScore(String(snap.score ?? 90))
                                    setEvalFeedback(snap.feedback ?? '')
                                  } catch (err: any) {
                                    showToast('Could not load submission', { description: err.message, variant: 'error' })
                                  }
                                }}
                              >
                                Inspect &amp; Verify (v{t.submissionCount})
                              </Button>
                            ) : (
                              <span className="text-slate-400">Not submitted yet</span>
                            )}
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {tab === 'approvals' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Quickly approve, shortlist, or reject internship applications, or open the full Application Center workbench.
                  </p>
                  <Link to="/portal/applications">
                    <Button variant="outline" size="sm">Open Full Application Workbench</Button>
                  </Link>
                </div>

                {applications.length === 0 ? (
                  <Card><CardContent className="py-10 text-center text-sm text-slate-500">No applications queued right now.</CardContent></Card>
                ) : (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <Card key={app.id}>
                        <CardContent className="pt-5 flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-teal-600">{app.applicationNumber}</span>
                              <Badge variant={app.status === 'APPROVED' ? 'success' : app.status === 'REJECTED' ? 'danger' : 'info'}>
                                {app.status}
                              </Badge>
                              <Badge variant="neutral">{app.pathway.replace(/_/g, ' ')}</Badge>
                            </div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {app.fullName} <span className="text-xs font-normal text-slate-500">({app.email})</span>
                            </p>
                            <p className="text-xs text-slate-500">
                              Domain: {app.preferredDomain} · Duration: {app.internshipDuration || 'N/A'} · College: {app.collegeName || app.currentLocation}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleApplicationDecision(app, 'SHORTLISTED')}>
                              Shortlist
                            </Button>
                            <Button size="sm" variant="primary" onClick={() => handleApplicationDecision(app, 'APPROVED')}>
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="danger" onClick={() => handleApplicationDecision(app, 'REJECTED')}>
                              <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'website' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Post Website Update / Info</CardTitle>
                    <CardDescription>
                      Publish announcements, new batch notices, or offers to the homepage and student dashboard.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateAnnouncement} className="space-y-3">
                      <input
                        type="text"
                        required
                        placeholder="Announcement headline"
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Short summary (shown on banner & cards)"
                        value={annSummary}
                        onChange={(e) => setAnnSummary(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                      />
                      <textarea
                        rows={3}
                        placeholder="Detailed update information (optional)"
                        value={annContent}
                        onChange={(e) => setAnnContent(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={annCategory}
                          onChange={(e) => setAnnCategory(e.target.value)}
                          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        >
                          <option value="UPDATE">Update</option>
                          <option value="ALERT">Important Alert</option>
                          <option value="BATCH">New Batch</option>
                          <option value="OFFER">Offer / Scholarship</option>
                          <option value="EVENT">Event / Webinar</option>
                        </select>
                        <select
                          value={annAudience}
                          onChange={(e) => setAnnAudience(e.target.value)}
                          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        >
                          <option value="ALL">Homepage + Students</option>
                          <option value="HOMEPAGE">Public Homepage Only</option>
                          <option value="STUDENTS">Student Dashboard Only</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="CTA label (e.g. Apply)"
                          value={annCtaLabel}
                          onChange={(e) => setAnnCtaLabel(e.target.value)}
                          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                        <input
                          type="text"
                          placeholder="CTA path (e.g. /apply)"
                          value={annCtaUrl}
                          onChange={(e) => setAnnCtaUrl(e.target.value)}
                          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={annPinned} onChange={(e) => setAnnPinned(e.target.checked)} />
                        Pin to top of website updates
                      </label>
                      <Button type="submit" disabled={savingAnn} className="w-full">
                        <Plus className="w-4 h-4 mr-1.5" /> {savingAnn ? 'Publishing...' : 'Publish Website Update'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <div className="lg:col-span-2 space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Published Website Updates ({announcements.length})</CardTitle>
                      <CardDescription>Toggle visibility or jump to full CMS modules below.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap gap-2 pb-2">
                        <Link to="/portal/cms">
                          <Button size="sm" variant="outline"><SlidersHorizontal className="w-3.5 h-3.5 mr-1" /> Homepage CMS</Button>
                        </Link>
                        <Link to="/portal/services">
                          <Button size="sm" variant="outline"><FolderKanban className="w-3.5 h-3.5 mr-1" /> IT Services CMS</Button>
                        </Link>
                        <Link to="/portal/internships">
                          <Button size="sm" variant="outline"><Layers className="w-3.5 h-3.5 mr-1" /> Programs &amp; Batches CMS</Button>
                        </Link>
                      </div>

                      {announcements.length === 0 ? (
                        <p className="text-sm text-slate-500 py-4">No announcements posted yet.</p>
                      ) : (
                        announcements.map((a) => (
                          <div
                            key={a.id}
                            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-navy-950/60 flex flex-wrap items-start justify-between gap-3"
                          >
                            <div className="space-y-1 max-w-xl">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="info">{a.category}</Badge>
                                <Badge variant="neutral">{a.audience}</Badge>
                                {a.pinned && (
                                  <Badge variant="warning">
                                    <Pin className="w-3 h-3 mr-1 inline" /> Pinned
                                  </Badge>
                                )}
                                <Badge variant={a.active ? 'success' : 'danger'}>{a.active ? 'LIVE' : 'HIDDEN'}</Badge>
                              </div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{a.title}</p>
                              <p className="text-xs text-slate-600 dark:text-slate-300">{a.summary}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleToggleAnnouncement(a)}>
                                {a.active ? 'Hide' : 'Publish'}
                              </Button>
                              <Button size="sm" variant="danger" onClick={() => handleDeleteAnnouncement(a.id)}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {tab === 'mail' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Direct Mail to Student(s)</CardTitle>
                    <CardDescription>
                      Sends email directly via configured mail provider and posts an instant in-app notification to the student&apos;s bell.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSendDirectMail} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Recipient Scope</label>
                        <select
                          value={mailTarget}
                          onChange={(e) => setMailTarget(e.target.value as any)}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        >
                          <option value="INDIVIDUAL">Individual Student Email</option>
                          <option value="BATCH">Entire Internship Batch</option>
                          <option value="ALL_STUDENTS">All Active Students</option>
                        </select>
                      </div>

                      {mailTarget === 'INDIVIDUAL' && (
                        <div>
                          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Student Email</label>
                          <input
                            type="email"
                            required
                            value={mailEmail}
                            onChange={(e) => setMailEmail(e.target.value)}
                            placeholder="student@university.edu"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                          />
                        </div>
                      )}

                      {mailTarget === 'BATCH' && (
                        <div>
                          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Select Batch</label>
                          <select
                            required
                            value={mailBatchId}
                            onChange={(e) => setMailBatchId(e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                          >
                            <option value="">Select cohort...</option>
                            {batches.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.batchCode} — {b.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Subject</label>
                        <input
                          type="text"
                          required
                          value={mailSubject}
                          onChange={(e) => setMailSubject(e.target.value)}
                          placeholder="Important update regarding your internship"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Message</label>
                        <textarea
                          rows={5}
                          required
                          value={mailBody}
                          onChange={(e) => setMailBody(e.target.value)}
                          placeholder="Write your message to the student(s)..."
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                        />
                      </div>

                      <Button type="submit" disabled={sendingMail} className="w-full">
                        <Send className="w-4 h-4 mr-1.5" /> {sendingMail ? 'Sending...' : 'Send Direct Mail'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Sent Direct Mail History</CardTitle>
                    <CardDescription>Audit log of trainer-to-student emails and delivery statuses.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {mailLogs.length === 0 ? (
                      <p className="text-sm text-slate-500 py-6 text-center">No direct student emails sent yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {mailLogs.map((log) => (
                          <div key={log.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-white">{log.subject}</span>
                              <div className="flex items-center gap-2">
                                <Badge variant={log.deliveryStatus === 'FAILED' ? 'danger' : 'success'}>
                                  {log.deliveryStatus}
                                </Badge>
                                <span className="text-[11px] text-slate-400">
                                  {new Date(log.sentAt).toLocaleString()}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-500">
                              To: {log.recipientName} ({log.recipientEmail}) {log.batchCode ? `· Cohort ${log.batchCode}` : ''}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{log.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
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
