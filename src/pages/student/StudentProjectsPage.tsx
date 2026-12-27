import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, FolderKanban } from 'lucide-react'
import { studentPortalApi, type StudentProjectItem } from '@/services/studentPortalApi'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentProjectsPage() {
  const [projects, setProjects] = useState<StudentProjectItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setProjects(await studentPortalApi.getProjects())
    } catch (err: any) {
      setError(err.message || 'Unable to load assigned projects.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <>
      <Helmet>
        <title>My Projects | Student Portal | Mavrista</title>
      </Helmet>

      <StudentLayout title="My Projects" subtitle="Assigned project blueprints, milestones, resources, and completion progress">
        {loading ? (
          <LoadingState label="Loading assigned projects..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No project milestones assigned yet"
            description="Once your coordinator links tasks to an engineering project for your batch or account, it will appear here."
          />
        ) : (
          <div className="space-y-6">
            {projects.map((proj) => (
              <Card key={proj.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FolderKanban className="w-5 h-5 text-teal-600" />
                      <CardTitle>{proj.title}</CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="neutral">{proj.category}</Badge>
                      <Badge variant={proj.status === 'COMPLETED' ? 'success' : 'info'}>{proj.status}</Badge>
                    </div>
                  </div>
                  <CardDescription>{proj.overview || proj.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Live Project Progress */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span>Milestone Progress ({proj.completedTasks}/{proj.totalTasks} tasks approved)</span>
                      <span className="text-teal-600">{proj.progressPercent}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 dark:bg-navy-950 overflow-hidden">
                      <div className="h-full bg-teal-600" style={{ width: `${proj.progressPercent}%` }} />
                    </div>
                  </div>

                  {proj.techStack && (
                    <div className="flex flex-wrap gap-1.5">
                      {proj.techStack.split(',').map((t) => (
                        <span key={t.trim()} className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-navy-950 text-xs font-mono">
                          {t.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  {proj.documentation && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs whitespace-pre-line">
                      <p className="font-semibold text-slate-500 uppercase mb-1">Resources &amp; Documentation</p>
                      {proj.documentation}
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Milestones &amp; Tasks</p>
                    {proj.tasks.map((task) => (
                      <div key={task.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div>
                          <p className="text-sm font-semibold">{task.title}</p>
                          <p className="text-xs text-slate-500">
                            {task.taskCode} · Due {task.dueDate || 'Flexible'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={task.status === 'APPROVED' ? 'success' : task.overdue ? 'danger' : 'info'}>
                            {task.status.replace(/_/g, ' ')}
                          </Badge>
                          <Link to={`/student/tasks/${task.id}`}>
                            <Button size="sm" variant="outline">
                              Open <ArrowRight className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </StudentLayout>
    </>
  )
}
