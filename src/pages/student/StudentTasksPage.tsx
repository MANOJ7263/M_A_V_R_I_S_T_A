import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, Calendar, LayoutGrid, List as ListIcon, Search } from 'lucide-react'
import { studentPortalApi, type StudentTaskItem } from '@/services/studentPortalApi'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

function statusVariant(st: string) {
  switch (st) {
    case 'APPROVED': return 'success'
    case 'REJECTED':
    case 'OVERDUE': return 'danger'
    case 'REVISION_REQUIRED': return 'warning'
    default: return 'info'
  }
}

export default function StudentTasksPage() {
  const [tasks, setTasks] = useState<StudentTaskItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards')

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [priority, setPriority] = useState('ALL')
  const [sortBy, setSortBy] = useState('dueDate')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await studentPortalApi.listTasks({ search, status, priority, sortBy, page, size: 9 })
      setTasks(res.content)
      setTotalPages(res.totalPages)
    } catch (err: any) {
      setError(err.message || 'Unable to load tasks.')
    } finally {
      setLoading(false)
    }
  }, [search, status, priority, sortBy, page])

  useEffect(() => {
    load()
  }, [load])

  return (
    <>
      <Helmet>
        <title>My Tasks | Student Portal | Mavrista</title>
      </Helmet>

      <StudentLayout title="My Tasks" subtitle="Search, filter, inspect guidelines, and submit engineering deliverables">
        {/* Toolbar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0) }}
              placeholder="Search task title or code..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(0) }}
            className="md:col-span-3 px-3 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="NOT_STARTED">Not Started</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="REVISION_REQUIRED">Revision Required</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="OVERDUE">Overdue</option>
          </select>
          <select
            value={priority}
            onChange={(e) => { setPriority(e.target.value); setPage(0) }}
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          >
            <option value="dueDate">Sort: Deadline</option>
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title</option>
          </select>
          <div className="md:col-span-1 flex gap-1 justify-end">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              className={`p-2.5 rounded-xl border cursor-pointer ${viewMode === 'cards' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white dark:bg-navy-900 border-slate-200 dark:border-slate-800'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2.5 rounded-xl border cursor-pointer ${viewMode === 'list' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white dark:bg-navy-900 border-slate-200 dark:border-slate-800'}`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading assigned tasks..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : tasks.length === 0 ? (
          <EmptyState
            title="No assigned tasks found"
            description="When your coordinator or project manager assigns tasks to you or your batch, they appear here."
          />
        ) : (
          <>
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {tasks.map((task) => (
                  <Card key={task.id} className="flex flex-col card-hover">
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-xs font-bold text-teal-600">{task.taskCode}</span>
                        <div className="flex gap-1.5">
                          <Badge variant="neutral">{task.priority}</Badge>
                          <Badge variant={statusVariant(task.status)}>{task.status.replace(/_/g, ' ')}</Badge>
                        </div>
                      </div>
                      <CardTitle className="text-base">{task.title}</CardTitle>
                      <CardDescription className="line-clamp-2">{task.description || task.instructions}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 text-xs text-slate-500 space-y-1.5">
                      {task.category && <p>Category: <strong>{task.category}</strong></p>}
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Assigned: {task.assignedDate || '-'} · Deadline: <strong>{task.dueDate || 'Flexible'}</strong>
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Link to={`/student/tasks/${task.id}`} className="w-full">
                        <Button size="sm" variant="outline" className="w-full justify-center">
                          View Task &amp; Submit <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <Card key={task.id}>
                    <CardContent className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-teal-600">{task.taskCode}</span>
                          <Badge variant="neutral">{task.priority}</Badge>
                          <Badge variant={statusVariant(task.status)}>{task.status.replace(/_/g, ' ')}</Badge>
                          {task.category && <Badge variant="neutral">{task.category}</Badge>}
                        </div>
                        <p className="font-bold text-slate-900 dark:text-white">{task.title}</p>
                        <p className="text-xs text-slate-500">
                          Assigned {task.assignedDate || '-'} · Due {task.dueDate || 'Flexible'} · Submissions: {task.submissionCount}
                        </p>
                      </div>
                      <Link to={`/student/tasks/${task.id}`} className="shrink-0">
                        <Button size="sm" variant="outline">
                          Open <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-6">
                <Button size="sm" variant="outline" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <span className="text-xs text-slate-500">
                  Page {page + 1} of {totalPages}
                </span>
                <Button size="sm" variant="outline" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </StudentLayout>
    </>
  )
}
