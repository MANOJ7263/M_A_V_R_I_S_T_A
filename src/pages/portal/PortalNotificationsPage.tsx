import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Bell, CheckCheck, RefreshCw } from 'lucide-react'
import { studentPortalApi, type NotificationItem } from '@/services/studentPortalApi'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

export default function PortalNotificationsPage() {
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

  const markRead = async (id: string) => {
    try {
      await studentPortalApi.markNotificationRead(id)
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  const markAllRead = async () => {
    try {
      await studentPortalApi.markAllNotificationsRead()
      setItems((prev) => prev.map((n) => ({ ...n, read: true })))
      showToast('All caught up', { variant: 'success' })
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    }
  }

  const unreadCount = items.filter((i) => !i.read).length

  return (
    <>
      <Helmet>
        <title>Notifications | Mavrista Portal</title>
      </Helmet>
      <DashboardShell
        title="Notifications"
        subtitle={`${unreadCount} unread alert${unreadCount === 1 ? '' : 's'} for your account`}
        actions={
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button size="sm" variant="outline" onClick={markAllRead}>
                <CheckCheck className="w-4 h-4 mr-1.5" /> Mark all read
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={load}>
              <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
            </Button>
          </div>
        }
      >
        {loading ? (
          <LoadingState label="Loading notifications..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center space-y-2">
              <Bell className="w-8 h-8 mx-auto text-slate-400" />
              <p className="text-sm text-slate-500">No notifications yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <Card key={n.id} className={n.read ? 'opacity-80' : 'border-teal-300 dark:border-teal-700'}>
                <CardContent className="pt-5 flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <Badge variant={n.read ? 'neutral' : 'info'}>{n.type}</Badge>
                      {!n.read && <Badge variant="warning">Unread</Badge>}
                      <span className="text-xs text-slate-400">{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                    {n.link && (
                      <Link to={n.link} className="text-xs font-semibold text-teal-600 hover:underline inline-block pt-1">
                        Open linked section →
                      </Link>
                    )}
                  </div>
                  {!n.read && (
                    <Button size="sm" variant="outline" onClick={() => markRead(n.id)}>
                      Mark read
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </>
  )
}
