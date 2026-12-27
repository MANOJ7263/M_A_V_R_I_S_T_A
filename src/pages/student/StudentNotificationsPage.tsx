import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Bell, CheckCheck } from 'lucide-react'
import { studentPortalApi, type NotificationItem } from '@/services/studentPortalApi'
import { useToast } from '@/context/ToastContext'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentNotificationsPage() {
  const { showToast } = useToast()
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setItems(await studentPortalApi.listNotifications())
    } catch (err: any) {
      setError(err.message || 'Unable to load notifications.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleMarkRead = async (id: string) => {
    try {
      await studentPortalApi.markNotificationRead(id)
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  const handleMarkAll = async () => {
    try {
      await studentPortalApi.markAllNotificationsRead()
      setItems((prev) => prev.map((n) => ({ ...n, read: true })))
      showToast('All notifications marked read', { variant: 'success' })
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  return (
    <>
      <Helmet>
        <title>Notifications | Student Portal | Mavrista</title>
      </Helmet>

      <StudentLayout title="Notifications" subtitle="Task assignments, deadline reminders, evaluation feedback, and announcements">
        <div className="flex justify-end mb-4">
          {items.some((i) => !i.read) && (
            <Button size="sm" variant="outline" onClick={handleMarkAll}>
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </Button>
          )}
        </div>

        {loading ? (
          <LoadingState label="Loading notifications..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState title="You're all caught up" description="No notifications yet." />
        ) : (
          <div className="space-y-3 max-w-4xl">
            {items.map((n) => (
              <Card key={n.id} className={!n.read ? 'border-teal-500/40 bg-teal-50/20 dark:bg-teal-950/20' : ''}>
                <CardContent className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Bell className="w-3.5 h-3.5 text-teal-600" />
                      <Badge variant="neutral">{n.type}</Badge>
                      {!n.read && <Badge variant="new">New</Badge>}
                    </div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">{n.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                    <p className="text-[11px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {n.link && (
                      <Link to={n.link}>
                        <Button size="sm" variant="outline">Open</Button>
                      </Link>
                    )}
                    {!n.read && (
                      <Button size="sm" variant="ghost" onClick={() => handleMarkRead(n.id)}>
                        Mark Read
                      </Button>
                    )}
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
