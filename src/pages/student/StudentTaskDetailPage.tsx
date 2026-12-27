import React, { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  FileText,
  Play,
  Save,
  Send,
  ShieldCheck,
  Terminal,
  Upload,
  XCircle,
} from 'lucide-react'
import { studentPortalApi, type StudentTaskItem } from '@/services/studentPortalApi'
import {
  courseEnrollmentApi,
  type CodespaceNode,
  type RunCodeResponse,
  type TaskWorkspaceView,
  type VerificationReport,
} from '@/services/courseEnrollmentApi'
import { CodespaceEditor } from '@/components/CodespaceEditor'
import { TaskVideoLecture } from '@/components/TaskVideoLecture'
import { useToast } from '@/context/ToastContext'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/FormFields'
import { ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentTaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>()
  const { showToast } = useToast()

  const [task, setTask] = useState<StudentTaskItem | null>(null)
  const [workspace, setWorkspace] = useState<TaskWorkspaceView | null>(null)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({})
  const [codeCompletion, setCodeCompletion] = useState('')
  const [codespaceNodes, setCodespaceNodes] = useState<CodespaceNode[]>([])
  const [verificationReport, setVerificationReport] = useState<VerificationReport | null>(null)
  const [savingWs, setSavingWs] = useState(false)
  const [submittingWs, setSubmittingWs] = useState(false)
  const [runLang, setRunLang] = useState<'java' | 'python' | 'javascript'>('java')
  const [runningCode, setRunningCode] = useState(false)
  const [codeOutput, setCodeOutput] = useState<RunCodeResponse | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [githubUrl, setGithubUrl] = useState('')
  const [liveDemoUrl, setLiveDemoUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [comments, setComments] = useState('')
  const [zipFile, setZipFile] = useState<File | null>(null)
  const [docPdf, setDocPdf] = useState<File | null>(null)

  const load = useCallback(async () => {
    if (!taskId) return
    setLoading(true)
    setError(null)
    try {
      const [detail, ws] = await Promise.all([
        studentPortalApi.getTaskDetail(taskId),
        courseEnrollmentApi.getWorkspace(taskId).catch(() => null),
      ])
      setTask(detail)
      setWorkspace(ws)
      if (ws) {
        try {
          setQuizAnswers(ws.quizAnswersJson ? JSON.parse(ws.quizAnswersJson) : {})
        } catch {
          setQuizAnswers({})
        }
        setCodeCompletion(ws.codeCompletion || '')
        const slugLower = (ws.courseSlug || '').toLowerCase()
        if (slugLower.includes('python') || slugLower.includes('machine') || slugLower.includes('data')) {
          setRunLang('python')
        } else if (slugLower.includes('web') || slugLower.includes('react') || slugLower.includes('javascript') || slugLower.includes('front')) {
          setRunLang('javascript')
        } else {
          setRunLang('java')
        }
        try {
          setCodespaceNodes(ws.codespaceJson ? JSON.parse(ws.codespaceJson) : [])
        } catch {
          setCodespaceNodes([])
        }
        try {
          setVerificationReport(ws.verificationResultJson ? JSON.parse(ws.verificationResultJson) : null)
        } catch {
          setVerificationReport(null)
        }
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load task details.')
    } finally {
      setLoading(false)
    }
  }, [taskId])

  const parsedQuestions: string[] = (() => {
    if (!workspace?.starterCodeJson) return []
    try {
      const parsed = JSON.parse(workspace.starterCodeJson)
      return Array.isArray(parsed.questions) ? parsed.questions : []
    } catch {
      return []
    }
  })()

  const handleRunExerciseCode = async () => {
    setRunningCode(true)
    try {
      const res = await courseEnrollmentApi.runCode({
        language: runLang,
        code: codeCompletion,
      })
      setCodeOutput(res)
    } catch (err: any) {
      setCodeOutput({
        success: false,
        exitCode: -1,
        language: runLang,
        stdout: '',
        stderr: err.message || 'Unable to run code.',
        durationMs: 0,
      })
    } finally {
      setRunningCode(false)
    }
  }

  const handleSaveWorkspace = async () => {
    if (!task) return
    setSavingWs(true)
    try {
      const saved = await courseEnrollmentApi.saveWorkspace(task.id, {
        quizAnswersJson: JSON.stringify(quizAnswers),
        codeCompletion,
        codespaceJson: JSON.stringify(codespaceNodes),
      })
      setWorkspace(saved)
      showToast('Workspace Saved', { description: 'Draft answers, code, and files saved safely.', variant: 'success' })
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSavingWs(false)
    }
  }

  const handleVerifyAndSubmitWorkspace = async () => {
    if (!task) return
    setSubmittingWs(true)
    try {
      const report = await courseEnrollmentApi.submitWorkspace(task.id, {
        quizAnswersJson: JSON.stringify(quizAnswers),
        codeCompletion,
        codespaceJson: JSON.stringify(codespaceNodes),
        githubUrl,
        liveDemoUrl,
        notes,
      })
      setVerificationReport(report)
      showToast('Checks Passed & Submitted!', {
        description: `${report.passedCount}/${report.totalChecks} checks verified. Ready for trainer approval.`,
        variant: 'success',
      })
      await load()
    } catch (err: any) {
      showToast('Verification Failed', { description: err.message, variant: 'error' })
      await load()
    } finally {
      setSubmittingWs(false)
    }
  }

  useEffect(() => {
    load()
  }, [load])

  const handleToggleStart = async (next: 'NOT_STARTED' | 'IN_PROGRESS') => {
    if (!task) return
    try {
      const updated = await studentPortalApi.updateTaskStatus(task.id, next)
      setTask(updated)
      showToast(`Task marked ${next.replace('_', ' ')}`, { variant: 'success' })
    } catch (err: any) {
      showToast('Status update failed', { description: err.message, variant: 'error' })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!task) return
    setSubmitting(true)
    try {
      await studentPortalApi.submitTask(task.id, {
        githubUrl,
        liveDemoUrl,
        notes,
        comments,
        zipFile,
        docPdf,
      })
      showToast(`Submission v${task.submissionCount + 1} uploaded!`, { variant: 'success' })
      setGithubUrl('')
      setLiveDemoUrl('')
      setNotes('')
      setComments('')
      setZipFile(null)
      setDocPdf(null)
      await load()
    } catch (err: any) {
      showToast('Submission failed', { description: err.message, variant: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>{task ? `${task.title} | Task Details` : 'Task Details | Mavrista'}</title>
      </Helmet>

      <StudentLayout title={task?.title || 'Task Details'} subtitle={task ? `${task.taskCode} · Max Score ${task.maxScore}` : ''}>
        <div className="mb-4">
          <Link to="/student/tasks" className="inline-flex items-center gap-1.5 text-sm text-teal-600 hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to My Tasks
          </Link>
        </div>

        {loading ? (
          <LoadingState label="Loading task specifications..." />
        ) : error || !task ? (
          <ErrorState message={error || 'Task not found'} onRetry={load} />
        ) : (
          <div className="space-y-6 max-w-5xl">
            {/* Task Header & Status */}
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info">{task.taskCode}</Badge>
                    <Badge variant="neutral">{task.priority}</Badge>
                    {task.category && <Badge variant="neutral">{task.category}</Badge>}
                    <Badge variant={task.status === 'APPROVED' ? 'success' : task.overdue ? 'danger' : 'warning'}>
                      {task.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  {(task.status === 'NOT_STARTED' || task.status === 'IN_PROGRESS' || task.overdue) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleStart(task.status === 'IN_PROGRESS' ? 'NOT_STARTED' : 'IN_PROGRESS')}
                    >
                      {task.status === 'IN_PROGRESS' ? 'Mark Not Started' : 'Start Working (In Progress)'}
                    </Button>
                  )}
                </div>
                <CardDescription className="flex flex-wrap gap-4 pt-2 text-xs">
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Assigned: {task.assignedDate || '-'}</span>
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Deadline: <strong>{task.dueDate || 'Flexible'}</strong></span>
                  {task.projectTitle && <span>Project: <strong>{task.projectTitle}</strong></span>}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Instructions</p>
                  <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line">{task.instructions}</p>
                </div>

                {task.requirements && (
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Requirements</p>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{task.requirements}</p>
                  </div>
                )}

                {task.expectedOutput && (
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Expected Output</p>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{task.expectedOutput}</p>
                  </div>
                )}

                {task.referenceMaterials && (
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Reference Materials</p>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{task.referenceMaterials}</p>
                  </div>
                )}

                {task.submissionGuidelines && (
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Submission Guidelines</p>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{task.submissionGuidelines}</p>
                  </div>
                )}

                {task.evaluationCriteria && (
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Evaluation Criteria</p>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{task.evaluationCriteria}</p>
                  </div>
                )}

                {task.hasAttachment && (
                  <Button size="sm" variant="outline" onClick={() => studentPortalApi.downloadTaskAttachment(task.id)}>
                    <Download className="w-4 h-4" /> Download Task Resource Attachment
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Interactive Course Notes, Test Content, Code Completion & Project Codespace */}
            {workspace && (
              <div className="space-y-5">
                <TaskVideoLecture
                  courseSlug={workspace.courseSlug}
                  taskCode={workspace.taskCode || task.taskCode}
                  taskTitle={task.title}
                />

                {workspace.studyNotes && (
                  <Card className="border-indigo-200 dark:border-indigo-900">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <FileText className="w-4 h-4 text-indigo-600" /> Study Notes &amp; Exercise Guide
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">
                        {workspace.studyNotes}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {(workspace.taskType === 'CONTENT_EXERCISE' || workspace.taskType === 'CODE_EXERCISE' || parsedQuestions.length > 0) && (
                  <Card className="border-teal-200 dark:border-teal-800">
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <CardTitle className="text-base flex items-center gap-2">
                            <Code2 className="w-4 h-4 text-teal-600" /> Test Content &amp; Code Completion Exercise
                          </CardTitle>
                          <CardDescription>
                            Answer the test questions and replace every <code>// TODO:</code> placeholder in the code completion editor.
                          </CardDescription>
                        </div>
                        <Button size="sm" variant="outline" onClick={handleSaveWorkspace} disabled={savingWs}>
                          <Save className="w-3.5 h-3.5 mr-1" /> {savingWs ? 'Saving...' : 'Save Draft'}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {parsedQuestions.map((q, idx) => (
                        <div key={idx} className="space-y-1">
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">{q}</label>
                          <textarea
                            rows={2}
                            value={quizAnswers[String(idx)] || ''}
                            onChange={(e) => setQuizAnswers((prev) => ({ ...prev, [String(idx)]: e.target.value }))}
                            placeholder="Write your answer clearly (at least 1 sentence)..."
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                          />
                        </div>
                      ))}

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Code Completion Editor (Runnable)
                          </label>
                          <div className="flex items-center gap-2">
                            <select
                              value={runLang}
                              onChange={(e) => setRunLang(e.target.value as 'java' | 'python' | 'javascript')}
                              className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 font-mono"
                            >
                              <option value="java">Java</option>
                              <option value="python">Python 3</option>
                              <option value="javascript">JavaScript (Node)</option>
                            </select>
                            <button
                              type="button"
                              disabled={runningCode || !codeCompletion.trim()}
                              onClick={handleRunExerciseCode}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5" /> {runningCode ? 'Running...' : 'Run Code'}
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={10}
                          spellCheck={false}
                          value={codeCompletion}
                          onChange={(e) => setCodeCompletion(e.target.value)}
                          placeholder="Write your completed solution code here..."
                          className="w-full p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs sm:text-[13px] leading-6 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />

                        {/* Output Area */}
                        <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-mono">
                            <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
                              <Terminal className="w-3.5 h-3.5 text-teal-400" /> Output Area
                            </span>
                            {codeOutput ? (
                              <span className={codeOutput.success ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                                {codeOutput.success ? `SUCCESS · ${codeOutput.durationMs}ms` : `ERROR (exit ${codeOutput.exitCode}) · ${codeOutput.durationMs}ms`}
                              </span>
                            ) : (
                              <span className="text-slate-500">Click &ldquo;Run Code&rdquo; to see output</span>
                            )}
                          </div>
                          <pre className="p-3 text-xs font-mono whitespace-pre-wrap min-h-[72px] max-h-56 overflow-y-auto">
                            {runningCode ? (
                              <span className="text-slate-400">Compiling &amp; running {runLang}...</span>
                            ) : codeOutput ? (
                              <>
                                {codeOutput.stdout && <span className="text-emerald-300">{codeOutput.stdout}</span>}
                                {codeOutput.stderr && <span className="text-rose-300">{codeOutput.stderr}</span>}
                                {!codeOutput.stdout && !codeOutput.stderr && (
                                  <span className="text-slate-500">(Program finished with no output)</span>
                                )}
                              </>
                            ) : (
                              <span className="text-slate-500">Program stdout and error messages will appear here.</span>
                            )}
                          </pre>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Button variant="outline" onClick={handleSaveWorkspace} disabled={savingWs}>
                          <Save className="w-4 h-4 mr-1.5" /> Save Progress
                        </Button>
                        <Button variant="primary" onClick={handleVerifyAndSubmitWorkspace} disabled={submittingWs}>
                          <ShieldCheck className="w-4 h-4 mr-1.5" /> {submittingWs ? 'Verifying & Submitting...' : 'Verify & Submit Exercise'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {workspace.taskType === 'CODESPACE_PROJECT' && (
                  <Card className="border-sky-200 dark:border-sky-900">
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <CardTitle className="text-base flex items-center gap-2">
                            <Code2 className="w-4 h-4 text-sky-600" /> Interactive Project Codespace
                          </CardTitle>
                          <CardDescription>
                            Create folders and source files, edit your project code, preview HTML live, save drafts, and verify/submit.
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <CodespaceEditor
                        nodes={codespaceNodes}
                        onChange={setCodespaceNodes}
                        onSave={handleSaveWorkspace}
                        saving={savingWs}
                      />
                      <div className="flex flex-wrap items-center gap-3">
                        <Button variant="outline" onClick={handleSaveWorkspace} disabled={savingWs}>
                          <Save className="w-4 h-4 mr-1.5" /> Save Codespace Draft
                        </Button>
                        <Button variant="primary" onClick={handleVerifyAndSubmitWorkspace} disabled={submittingWs}>
                          <ShieldCheck className="w-4 h-4 mr-1.5" /> {submittingWs ? 'Verifying Project...' : 'Verify & Submit Codespace Project'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {verificationReport && (
                  <Card className={verificationReport.passed ? 'border-emerald-300 dark:border-emerald-800' : 'border-rose-300 dark:border-rose-800'}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        {verificationReport.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600" />
                        )}
                        Automated Verification Proof ({verificationReport.passedCount}/{verificationReport.totalChecks} Checks Passed)
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Verified at {new Date(verificationReport.verifiedAt).toLocaleString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {verificationReport.checks.map((c, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs">
                          {c.passed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{c.label}</p>
                            <p className="text-slate-500">{c.detail}</p>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Submission & Revision Form */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {task.submissionCount > 0 ? `Submit Revision (v${task.submissionCount + 1})` : 'Submit Deliverable (v1)'}
                </CardTitle>
                <CardDescription>
                  Previous submission versions, reviewer comments, and marks are preserved automatically.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="GitHub Repository URL"
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username/repo"
                    />
                    <Input
                      label="Live Deployment URL"
                      type="url"
                      value={liveDemoUrl}
                      onChange={(e) => setLiveDemoUrl(e.target.value)}
                      placeholder="https://demo.example.com"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <label className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs cursor-pointer">
                      <Upload className="w-4 h-4 text-teal-600" />
                      <span className="truncate">{zipFile ? zipFile.name : 'Upload Source ZIP (.zip, max 25MB)'}</span>
                      <input type="file" accept=".zip,application/zip" className="hidden" onChange={(e) => setZipFile(e.target.files?.[0] ?? null)} />
                    </label>
                    <label className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs cursor-pointer">
                      <FileText className="w-4 h-4 text-teal-600" />
                      <span className="truncate">{docPdf ? docPdf.name : 'Upload PDF Documentation (.pdf, max 10MB)'}</span>
                      <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => setDocPdf(e.target.files?.[0] ?? null)} />
                    </label>
                  </div>
                  <Textarea
                    label="Implementation Description"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Summarize implemented features, test cases, and changes..."
                  />
                  <Textarea
                    label="Comments for Reviewer (Optional)"
                    rows={2}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                  />
                  <Button type="submit" disabled={submitting}>
                    <Send className="w-4 h-4" />
                    {submitting ? 'Uploading...' : `Submit Version v${task.submissionCount + 1}`}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Version History */}
            <Card>
              <CardHeader>
                <CardTitle>Submission &amp; Revision History ({task.submissionHistory.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {task.submissionHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">No submissions uploaded yet.</p>
                ) : (
                  task.submissionHistory.map((sub) => (
                    <div key={sub.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="info">Version v{sub.versionNumber}</Badge>
                          <Badge variant={sub.status === 'APPROVED' ? 'success' : sub.status === 'REVISION_REQUIRED' ? 'warning' : 'neutral'}>
                            {sub.status.replace(/_/g, ' ')}
                          </Badge>
                          {sub.score !== null && sub.score !== undefined && (
                            <span className="font-bold text-emerald-600">Score: {sub.score}/{sub.maxScore}</span>
                          )}
                        </div>
                        <span className="text-slate-400">{new Date(sub.submittedAt).toLocaleString()}</span>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {sub.githubUrl && (
                          <a href={sub.githubUrl} target="_blank" rel="noopener noreferrer" className="text-teal-600 underline inline-flex items-center gap-1">
                            GitHub <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {sub.liveDemoUrl && (
                          <a href={sub.liveDemoUrl} target="_blank" rel="noopener noreferrer" className="text-teal-600 underline inline-flex items-center gap-1">
                            Live Demo <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {sub.hasZipFile && (
                          <button type="button" onClick={() => studentPortalApi.downloadSubmissionFile(sub.id, 'zip')} className="text-teal-600 underline cursor-pointer">
                            Download ZIP
                          </button>
                        )}
                        {sub.hasDocPdf && (
                          <button type="button" onClick={() => studentPortalApi.downloadSubmissionFile(sub.id, 'doc')} className="text-teal-600 underline cursor-pointer">
                            Download PDF
                          </button>
                        )}
                      </div>

                      {sub.notes && <p className="text-slate-700 dark:text-slate-300">{sub.notes}</p>}
                      {sub.feedback && (
                        <div className="p-2.5 rounded-lg bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700">
                          <p className="font-semibold text-slate-500">Reviewer Feedback ({sub.reviewerName || 'Reviewer'}):</p>
                          <p className="text-slate-800 dark:text-slate-200 mt-0.5">{sub.feedback}</p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </StudentLayout>
    </>
  )
}
