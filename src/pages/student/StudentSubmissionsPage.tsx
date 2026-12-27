import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Download, ExternalLink, FileCheck2 } from 'lucide-react'
import { studentPortalApi, type TaskSubmissionItem } from '@/services/studentPortalApi'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentSubmissionsPage() {
  const [items, setItems] = useState<TaskSubmissionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setItems(await studentPortalApi.listSubmissions())
    } catch (err: any) {
      setError(err.message || 'Unable to load submissions.')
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
        <title>Submissions | Student Portal | Mavrista</title>
      </Helmet>

      <StudentLayout title="Task Submissions" subtitle="Complete versioned log of your uploaded code, links, and documentation">
        {loading ? (
          <LoadingState label="Loading submissions..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState title="No submissions uploaded" description="Open an assigned task under My Tasks to submit work." />
        ) : (
          <div className="space-y-4">
            {items.map((sub) => (
              <Card key={sub.id}>
                <CardContent className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileCheck2 className="w-4 h-4 text-teal-600" />
                      <span className="font-mono text-xs font-bold text-teal-600">{sub.taskCode}</span>
                      <Badge variant="info">v{sub.versionNumber}</Badge>
                      <Badge variant={sub.status === 'APPROVED' ? 'success' : sub.status === 'REVISION_REQUIRED' ? 'warning' : 'neutral'}>
                        {sub.status.replace(/_/g, ' ')}
                      </Badge>
                      {sub.score !== null && sub.score !== undefined && (
                        <Badge variant="available">Score {sub.score}/{sub.maxScore}</Badge>
                      )}
                    </div>
                    <p className="font-bold text-slate-900 dark:text-white">{sub.taskTitle}</p>
                    <p className="text-xs text-slate-500">Submitted {new Date(sub.submittedAt).toLocaleString()}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {sub.githubUrl && (
                      <a href={sub.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline">GitHub <ExternalLink className="w-3.5 h-3.5" /></Button>
                      </a>
                    )}
                    {sub.hasZipFile && (
                      <Button size="sm" variant="outline" onClick={() => studentPortalApi.downloadSubmissionFile(sub.id, 'zip')}>
                        <Download className="w-3.5 h-3.5" /> ZIP
                      </Button>
                    )}
                    {sub.hasDocPdf && (
                      <Button size="sm" variant="outline" onClick={() => studentPortalApi.downloadSubmissionFile(sub.id, 'doc')}>
                        <Download className="w-3.5 h-3.5" /> PDF
                      </Button>
                    )}
                    <Link to={`/student/tasks/${sub.taskId}`}>
                      <Button size="sm">View Task</Button>
                    </Link>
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
