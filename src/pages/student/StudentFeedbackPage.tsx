import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { MessageSquare } from 'lucide-react'
import { studentPortalApi, type TaskSubmissionItem } from '@/services/studentPortalApi'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentFeedbackPage() {
  const [items, setItems] = useState<TaskSubmissionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setItems(await studentPortalApi.listFeedback())
    } catch (err: any) {
      setError(err.message || 'Unable to load evaluation feedback.')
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
        <title>Mentor Feedback | Student Portal | Mavrista</title>
      </Helmet>

      <StudentLayout title="Reviewer Feedback & Marks" subtitle="Rubric evaluations, scores, and revision comments">
        {loading ? (
          <LoadingState label="Loading feedback..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState title="No evaluations yet" description="Once a reviewer evaluates your submission, marks and feedback appear here." />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-teal-600" />
                      <CardTitle className="text-base">{item.taskTitle} (v{item.versionNumber})</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.score !== null && item.score !== undefined && (
                        <Badge variant="available">Marks: {item.score} / {item.maxScore}</Badge>
                      )}
                      <Badge variant={item.status === 'APPROVED' ? 'success' : item.status === 'REVISION_REQUIRED' ? 'warning' : 'danger'}>
                        {item.status.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>
                    Reviewed by {item.reviewerName || 'Technical Reviewer'}
                    {item.reviewedAt ? ` on ${new Date(item.reviewedAt).toLocaleString()}` : ''}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line">
                    {item.feedback || 'Evaluation completed without additional notes.'}
                  </p>
                  {item.status === 'REVISION_REQUIRED' && (
                    <Link to={`/student/tasks/${item.taskId}`}>
                      <Button size="sm">Upload Revised Submission</Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </StudentLayout>
    </>
  )
}
