import React, { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import {
  Archive,
  BarChart3,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  Plus,
  Upload,
} from 'lucide-react'
import {
  studentPortalApi,
  type AdminTaskItem,
  type TaskAnalytics,
  type TaskSubmissionItem,
} from '@/services/studentPortalApi'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { Input, Textarea } from '@/components/ui/FormFields'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { ErrorState, LoadingState } from '@/components/ui/States'

type TasksTab = 'tasks' | 'submissions' | 'analytics'

const EMPTY_TASK = {
  title: '',
  description: '',
  category: 'Backend',
  priority: 'MEDIUM',
  instructions: '',
  requirements: '',
  expectedOutput: '',
  referenceMaterials: '',
  submissionGuidelines: '',
  evaluationCriteria: 'Code Quality|35\nFunctionality|40\nDocumentation|25',
  weekNumber: 1,
  assignedDate: '',
  dueDate: '',
  maxScore: 100,
  projectId: '',
  batchId: '',
  assignedStudentId: '',
}

export default function AdminTasksPage() {
  const { hasPermission } = useAuth()
  const { showToast } = useToast()
  const canManageTasks = hasPermission('PROJECT_MANAGE')

  const [tab, setTab] = useState<TasksTab>(canManageTasks ? 'tasks' : 'submissions')
  const [tasks, setTasks] = useState<AdminTaskItem[]>([])
  const [submissions, setSubmissions] = useState<TaskSubmissionItem[]>([])
  const [analytics, setAnalytics] = useState<TaskAnalytics | null>(null)
  const [batches, setBatches] = useState<Array<{ id: string; batchCode: string; name: string }>>([])
  const [projects, setProjects] = useState<Array<{ id: string; title: string }>>([])
  const [students, setStudents] = useState<Array<{ id: string; fullName: string; email: string }>>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [subStatusFilter, setSubStatusFilter] = useState('ALL')

  const [taskModal, setTaskModal] = useState(false)
  const [editingTask, setEditingTask] = useState<AdminTaskItem | null>(null)
  const [taskForm, setTaskForm] = useState(EMPTY_TASK)
  const [attachFile, setAttachFile] = useState<File | null>(null)

  const [evalTarget, setEvalTarget] = useState<TaskSubmissionItem | null>(null)
  const [evalStatus, setEvalStatus] = useState('APPROVED')
  const [evalScore, setEvalScore] = useState<string>('90')
  const [evalFeedback, setEvalFeedback] = useState('')

  const [archiveTarget, setArchiveTarget] = useState<AdminTaskItem | null>(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [tRes, sRes, aRes] = await Promise.all([
        studentPortalApi.listAdminTasks({ search }),
        studentPortalApi.listAdminSubmissions({ status: subStatusFilter, search }),
        studentPortalApi.getTaskAnalytics(),
      ])
      setTasks(tRes.content)
      setSubmissions(sRes.content)
      setAnalytics(aRes)
    } catch (err: any) {
      setError(err.message || 'Failed to load tasks & submissions.')
    } finally {
      setLoading(false)
    }
  }, [search, subStatusFilter])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  useEffect(() => {
    studentPortalApi.listTaskBatches().then(setBatches).catch(() => {})
    studentPortalApi.listTaskProjects().then(setProjects).catch(() => {})
    studentPortalApi.listTaskStudents().then(setStudents).catch(() => {})
  }, [])

  const openCreateTask = () => {
    setEditingTask(null)
    setTaskForm(EMPTY_TASK)
    setAttachFile(null)
    setTaskModal(true)
  }

  const openEditTask = (t: AdminTaskItem) => {
    setEditingTask(t)
    setTaskForm({
      title: t.title,
      description: t.description ?? '',
      category: t.category ?? 'Engineering',
      priority: t.priority,
      instructions: t.instructions,
      requirements: t.requirements ?? '',
      expectedOutput: t.expectedOutput ?? '',
      referenceMaterials: t.referenceMaterials ?? '',
      submissionGuidelines: t.submissionGuidelines ?? '',
      evaluationCriteria: t.evaluationCriteria ?? '',
      weekNumber: t.weekNumber,
      assignedDate: t.assignedDate ?? '',
      dueDate: t.dueDate ?? '',
      maxScore: t.maxScore,
      projectId: t.projectId ?? '',
      batchId: t.batchId ?? '',
      assignedStudentId: t.assignedStudentId ?? '',
    })
    setAttachFile(null)
    setTaskModal(true)
  }

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...taskForm,
        assignedDate: taskForm.assignedDate || null,
        dueDate: taskForm.dueDate || null,
        projectId: taskForm.projectId || null,
        batchId: taskForm.batchId || null,
        assignedStudentId: taskForm.assignedStudentId || null,
      }
      const saved = editingTask
        ? await studentPortalApi.updateAdminTask(editingTask.id, payload)
        : await studentPortalApi.createAdminTask(payload)

      if (attachFile) {
        await studentPortalApi.uploadTaskAttachment(saved.id, attachFile)
      }
      showToast(editingTask ? 'Task updated' : 'Task created & assigned', { variant: 'success' })
      setTaskModal(false)
      await loadAll()
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!evalTarget) return
    setSaving(true)
    try {
      await studentPortalApi.evaluateSubmission(evalTarget.id, {
        status: evalStatus,
        score: evalScore.trim() ? Number(evalScore) : null,
        feedback: evalFeedback,
      })
      showToast('Evaluation saved & student notified', { variant: 'success' })
      setEvalTarget(null)
      await loadAll()
    } catch (err: any) {
      showToast('Evaluation failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleArchiveTask = async () => {
    if (!archiveTarget) return
    setSaving(true)
    try {
      await studentPortalApi.archiveAdminTask(archiveTarget.id)
      showToast('Task archived', { variant: 'success' })
      setArchiveTarget(null)
      await loadAll()
    } catch (err: any) {
      showToast('Archive failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const taskColumns: DataTableColumn<AdminTaskItem>[] = [
    {
      key: 'title',
      header: 'Task',
      sortable: true,
      sortValue: (r) => r.title,
      render: (r) => (
        <div>
          <p className="font-mono text-xs font-bold text-teal-600">{r.taskCode}</p>
          <p className="font-semibold text-slate-900 dark:text-white">{r.title}</p>
        </div>
      ),
    },
    {
      key: 'target',
      header: 'Assigned To',
      render: (r) => (
        <div className="text-xs">
          {r.batchName && <p>Batch: <strong>{r.batchName}</strong></p>}
          {r.assignedStudentName && <p>Student: <strong>{r.assignedStudentName}</strong></p>}
          {!r.batchName && !r.assignedStudentName && <span className="text-slate-400">Unassigned</span>}
        </div>
      ),
    },
    { key: 'prio', header: 'Priority', render: (r) => <Badge variant="neutral">{r.priority}</Badge> },
    { key: 'due', header: 'Deadline', render: (r) => <span className="text-xs">{r.dueDate || 'Flexible'}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        canManageTasks ? (
          <div className="flex gap-1.5">
            <Button size="sm" variant="outline" onClick={() => openEditTask(r)}>
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(r)}>
              <Archive className="w-3.5 h-3.5 text-rose-500" />
            </Button>
          </div>
        ) : null,
    },
  ]

  const submissionColumns: DataTableColumn<TaskSubmissionItem>[] = [
    {
      key: 'stu',
      header: 'Student',
      render: (r) => (
        <div>
          <p className="font-semibold">{r.studentName}</p>
          <p className="text-xs text-slate-500">{r.studentEmail}</p>
        </div>
      ),
    },
    {
      key: 'task',
      header: 'Task & Version',
      render: (r) => (
        <div>
          <p className="font-semibold text-sm">{r.taskTitle}</p>
          <p className="text-xs font-mono text-teal-600">v{r.versionNumber} · {r.taskCode}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Evaluation',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Badge variant={r.status === 'APPROVED' ? 'success' : r.status === 'REVISION_REQUIRED' ? 'warning' : 'info'}>
            {r.status}
          </Badge>
          {r.score !== null && r.score !== undefined && (
            <span className="text-xs font-bold">{r.score}/{r.maxScore}</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Review',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEvalTarget(r)
              setEvalStatus(r.status === 'SUBMITTED' ? 'APPROVED' : r.status)
              setEvalScore(r.score !== null && r.score !== undefined ? String(r.score) : String(r.maxScore))
              setEvalFeedback(r.feedback ?? '')
            }}
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Evaluate
          </Button>
          {r.hasZipFile && (
            <Button size="sm" variant="ghost" onClick={() => studentPortalApi.downloadAdminSubmissionFile(r.id, 'zip')} title="Download ZIP">
              <Download className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Tasks & Submissions | Mavrista Portal</title>
      </Helmet>

      <DashboardShell
        title="Tasks, Submissions & Review"
        subtitle="Create batch or individual tasks, attach resources, evaluate versioned submissions, and inspect analytics"
        actions={
          canManageTasks ? (
            <Button size="sm" onClick={openCreateTask}>
              <Plus className="w-4 h-4" /> Create Task
            </Button>
          ) : undefined
        }
      >
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'tasks' as const, label: `Tasks (${tasks.length})` },
            { id: 'submissions' as const, label: `Submissions (${submissions.length})` },
            { id: 'analytics' as const, label: 'Task Analytics' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                tab === item.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab !== 'analytics' && (
          <div className="grid sm:grid-cols-2 gap-3 mb-4 max-w-2xl">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search task title, code, or student..."
              className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
            />
            {tab === 'submissions' && (
              <select
                value={subStatusFilter}
                onChange={(e) => setSubStatusFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="ALL">All Submission Statuses</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="REVISION_REQUIRED">Revision Required</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            )}
          </div>
        )}

        {error ? (
          <ErrorState message={error} onRetry={loadAll} />
        ) : loading ? (
          <LoadingState label="Loading tasks..." />
        ) : (
          <>
            {tab === 'tasks' && (
              <DataTable
                data={tasks}
                columns={taskColumns}
                keyExtractor={(r) => r.id}
                emptyTitle="No tasks created yet"
                emptyDescription="Click Create Task to assign practical work to batches or students."
              />
            )}

            {tab === 'submissions' && (
              <DataTable
                data={submissions}
                columns={submissionColumns}
                keyExtractor={(r) => r.id}
                emptyTitle="No student submissions"
                emptyDescription="Submissions uploaded by students appear here for evaluation."
              />
            )}

            {tab === 'analytics' && analytics && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                  {[
                    { label: 'Total Tasks', val: analytics.totalTasks },
                    { label: 'Total Submissions', val: analytics.totalSubmissions },
                    { label: 'Pending Review', val: analytics.pendingReviews },
                    { label: 'Approved', val: analytics.approvedSubmissions },
                    { label: 'Approval Rate', val: `${analytics.approvalRatePercent}%` },
                    { label: 'Average Score', val: analytics.averageScore },
                  ].map((k) => (
                    <Card key={k.label}>
                      <CardContent className="pt-5">
                        <p className="text-xs text-slate-500">{k.label}</p>
                        <p className="text-2xl font-bold mt-1">{k.val}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-2"><BarChart3 className="w-4 h-4 text-teal-600" /><CardTitle className="text-base">Tasks by Priority</CardTitle></div>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs">
                      {Object.entries(analytics.tasksByPriority).map(([k, v]) => (
                        <div key={k} className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                          <span>{k}</span><strong>{v}</strong>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Submissions by Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs">
                      {Object.entries(analytics.submissionsByStatus).map(([k, v]) => (
                        <div key={k} className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                          <span>{k.replace(/_/g, ' ')}</span><strong>{v}</strong>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </>
        )}
      </DashboardShell>

      {/* Create / Edit Task Modal */}
      <Modal
        open={taskModal}
        onClose={() => setTaskModal(false)}
        title={editingTask ? `Edit Task: ${editingTask.taskCode}` : 'Create Task'}
        maxWidthClassName="max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Input label="Title *" value={taskForm.title} onChange={(e) => setTaskForm((f) => ({ ...f, title: e.target.value }))} required />
            </div>
            <Input label="Category" value={taskForm.category} onChange={(e) => setTaskForm((f) => ({ ...f, category: e.target.value }))} />
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Priority</label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm((f) => ({ ...f, priority: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            <Input label="Assigned Date" type="date" value={taskForm.assignedDate} onChange={(e) => setTaskForm((f) => ({ ...f, assignedDate: e.target.value }))} />
            <Input label="Deadline" type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm((f) => ({ ...f, dueDate: e.target.value }))} />
            <Input label="Max Score" type="number" value={taskForm.maxScore} onChange={(e) => setTaskForm((f) => ({ ...f, maxScore: Number(e.target.value) }))} />
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Project (Optional)</label>
              <select
                value={taskForm.projectId}
                onChange={(e) => setTaskForm((f) => ({ ...f, projectId: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Assign to Batch</label>
              <select
                value={taskForm.batchId}
                onChange={(e) => setTaskForm((f) => ({ ...f, batchId: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
              >
                <option value="">No batch</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.batchCode} — {b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Or Individual Student</label>
              <select
                value={taskForm.assignedStudentId}
                onChange={(e) => setTaskForm((f) => ({ ...f, assignedStudentId: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
              >
                <option value="">None</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName} ({s.email})</option>
                ))}
              </select>
            </div>
          </div>

          <Input label="Short Description" value={taskForm.description} onChange={(e) => setTaskForm((f) => ({ ...f, description: e.target.value }))} />
          <Textarea label="Task Instructions *" rows={3} value={taskForm.instructions} onChange={(e) => setTaskForm((f) => ({ ...f, instructions: e.target.value }))} required />
          <div className="grid sm:grid-cols-2 gap-3">
            <Textarea label="Requirements" rows={2} value={taskForm.requirements} onChange={(e) => setTaskForm((f) => ({ ...f, requirements: e.target.value }))} />
            <Textarea label="Expected Output" rows={2} value={taskForm.expectedOutput} onChange={(e) => setTaskForm((f) => ({ ...f, expectedOutput: e.target.value }))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Textarea label="Reference Materials" rows={2} value={taskForm.referenceMaterials} onChange={(e) => setTaskForm((f) => ({ ...f, referenceMaterials: e.target.value }))} />
            <Textarea label="Submission Guidelines" rows={2} value={taskForm.submissionGuidelines} onChange={(e) => setTaskForm((f) => ({ ...f, submissionGuidelines: e.target.value }))} />
          </div>
          <Textarea label="Evaluation Criteria" rows={2} value={taskForm.evaluationCriteria} onChange={(e) => setTaskForm((f) => ({ ...f, evaluationCriteria: e.target.value }))} />

          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs cursor-pointer">
            <Upload className="w-4 h-4 text-teal-600" />
            <span>{attachFile ? attachFile.name : 'Attach Task Resource PDF/ZIP (optional)'}</span>
            <input type="file" accept=".pdf,.zip,.doc,.docx,.png,.jpg,.jpeg" className="hidden" onChange={(e) => setAttachFile(e.target.files?.[0] ?? null)} />
          </label>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setTaskModal(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={saving}>{saving ? 'Saving...' : 'Save Task'}</Button>
          </div>
        </form>
      </Modal>

      {/* Evaluate Submission Modal */}
      <Modal
        open={Boolean(evalTarget)}
        onClose={() => setEvalTarget(null)}
        title={evalTarget ? `Evaluate v${evalTarget.versionNumber}: ${evalTarget.taskTitle}` : 'Evaluate Submission'}
      >
        {evalTarget && (
          <form onSubmit={handleEvaluate} className="space-y-4">
            <div className="text-xs space-y-1 p-3 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
              <p><strong>Student:</strong> {evalTarget.studentName} ({evalTarget.studentEmail})</p>
              <div className="flex flex-wrap gap-3 pt-1">
                {evalTarget.githubUrl && (
                  <a href={evalTarget.githubUrl} target="_blank" rel="noopener noreferrer" className="text-teal-600 underline inline-flex items-center gap-1">
                    GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {evalTarget.liveDemoUrl && (
                  <a href={evalTarget.liveDemoUrl} target="_blank" rel="noopener noreferrer" className="text-teal-600 underline inline-flex items-center gap-1">
                    Live Demo <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {evalTarget.hasZipFile && (
                  <button type="button" onClick={() => studentPortalApi.downloadAdminSubmissionFile(evalTarget.id, 'zip')} className="text-teal-600 underline cursor-pointer">
                    Download ZIP
                  </button>
                )}
                {evalTarget.hasDocPdf && (
                  <button type="button" onClick={() => studentPortalApi.downloadAdminSubmissionFile(evalTarget.id, 'doc')} className="text-teal-600 underline cursor-pointer">
                    Download PDF
                  </button>
                )}
              </div>
              {evalTarget.notes && <p className="pt-1 text-slate-600 dark:text-slate-300">{evalTarget.notes}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Decision</label>
                <select
                  value={evalStatus}
                  onChange={(e) => setEvalStatus(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  <option value="UNDER_REVIEW">UNDER REVIEW</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REVISION_REQUIRED">REVISION REQUIRED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
              <Input
                label={`Score (0 - ${evalTarget.maxScore})`}
                type="number"
                min={0}
                max={evalTarget.maxScore}
                value={evalScore}
                onChange={(e) => setEvalScore(e.target.value)}
              />
            </div>
            <Textarea label="Reviewer Feedback *" rows={3} value={evalFeedback} onChange={(e) => setEvalFeedback(e.target.value)} required />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEvalTarget(null)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={saving}>{saving ? 'Saving...' : 'Save Evaluation'}</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchiveTask}
        title="Archive Task?"
        description={`Archive "${archiveTarget?.title}"?`}
        confirmLabel="Archive"
        danger
        loading={saving}
      />
    </>
  )
}
