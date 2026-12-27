import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Briefcase, Calendar, UserCheck } from 'lucide-react'
import { studentPortalApi, type StudentInternshipOverview } from '@/services/studentPortalApi'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentInternshipPage() {
  const [data, setData] = useState<StudentInternshipOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setData(await studentPortalApi.getInternship())
    } catch (err: any) {
      setError(err.message || 'Unable to load internship info.')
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
        <title>My Internship | Student Portal | Mavrista</title>
      </Helmet>

      <StudentLayout title="My Internship" subtitle="Internship cohort, dates, assigned coordinator, and application history">
        {loading ? (
          <LoadingState label="Loading internship record..." />
        ) : error || !data ? (
          <ErrorState message={error || 'Internship details unavailable'} onRetry={load} />
        ) : (
          <div className="space-y-6 max-w-5xl">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-teal-600" />
                    <CardTitle>Active Internship Assignment</CardTitle>
                  </div>
                  <Badge variant={data.applicationStatus === 'ONBOARDED' || data.applicationStatus === 'COMPLETED' ? 'success' : 'info'}>
                    {data.applicationStatus.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <CardDescription>
                  Internship ID: <span className="font-mono font-semibold">{data.internshipCode || 'Assigned after onboarding'}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-400 uppercase font-semibold">Internship Domain</p>
                  <p className="font-bold mt-1">{data.internshipDomain || 'Pending assignment'}</p>
                  {data.internshipDuration && <p className="text-xs text-slate-500 mt-0.5">{data.internshipDuration}</p>}
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-400 uppercase font-semibold">Assigned Batch</p>
                  <p className="font-bold mt-1">{data.batchName || 'Pending batch assignment'}</p>
                  {data.batchCode && <p className="text-xs font-mono text-teal-600 mt-0.5">{data.batchCode} ({data.batchStatus})</p>}
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" /> Assigned Coordinator
                  </p>
                  <p className="font-bold mt-1">{data.coordinatorName || 'Pending coordinator'}</p>
                  {data.coordinatorEmail && <p className="text-xs text-slate-500 mt-0.5">{data.coordinatorEmail}</p>}
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-teal-600" />
                    <span className="text-xs text-slate-500">Start Date:</span>
                    <span className="font-semibold">{data.startDate || 'TBD'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-teal-600" />
                    <span className="text-xs text-slate-500">End Date:</span>
                    <span className="font-semibold">{data.endDate || 'TBD'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Application History */}
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle>Application History</CardTitle>
                  <CardDescription>All pathway and program applications linked to your account</CardDescription>
                </div>
                <Link to="/applications">
                  <Button size="sm" variant="outline">Apply via Application Center</Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.centralApplications.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                    <div>
                      <p className="font-mono text-xs font-bold text-teal-600">{a.applicationNumber}</p>
                      <p className="text-sm font-semibold">{a.preferredDomain} · {a.pathway.replace(/_/g, ' ')}</p>
                    </div>
                    <Badge variant="info">{a.status}</Badge>
                  </div>
                ))}
                {data.programApplications.map((pa) => (
                  <div key={pa.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                    <div>
                      <p className="font-mono text-xs font-bold text-indigo-600">{pa.applicationNumber}</p>
                      <p className="text-sm font-semibold">{pa.programTitle} ({pa.selectedDuration})</p>
                    </div>
                    <Badge variant="info">{pa.status}</Badge>
                  </div>
                ))}
                {data.centralApplications.length === 0 && data.programApplications.length === 0 && (
                  <p className="text-sm text-slate-500">No separate program applications found yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </StudentLayout>
    </>
  )
}
