import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowLeft, Download, FileSearch, RotateCcw } from 'lucide-react'
import {
  applicationCenterApi,
  type ApplicationSubmissionResponse,
} from '@/services/applicationCenterApi'
import { useToast } from '@/context/ToastContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

const PATHWAY_SLUG_MAP = {
  STUDENT_INTERNSHIP: 'student-internship',
  EXPERIENCED_JOB: 'experienced-jobs',
  INTERNATIONAL: 'international',
}

function statusVariant(status: string) {
  switch (status) {
    case 'APPROVED':
    case 'SHORTLISTED':
      return 'success'
    case 'REJECTED':
    case 'WITHDRAWN':
      return 'danger'
    case 'ON_HOLD':
    case 'DRAFT':
      return 'warning'
    default:
      return 'info'
  }
}

export default function ApplicationTrackPage() {
  const { showToast } = useToast()
  const [applications, setApplications] = useState<ApplicationSubmissionResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lookupId, setLookupId] = useState('')
  const [tracked, setTracked] = useState<ApplicationSubmissionResponse | null>(null)
  const [searching, setSearching] = useState(false)
  const [withdrawTarget, setWithdrawTarget] = useState<ApplicationSubmissionResponse | null>(null)
  const [withdrawing, setWithdrawing] = useState(false)

  const loadMine = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const list = await applicationCenterApi.listMyApplications()
      setApplications(list)
    } catch (err: any) {
      setError(err.message || 'Could not load your applications.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMine()
  }, [loadMine])

  const handleTrackSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lookupId.trim()) return
    setSearching(true)
    try {
      const res = await applicationCenterApi.trackMyApplication(lookupId)
      setTracked(res)
    } catch (err: any) {
      setTracked(null)
      showToast('Lookup returned no match', { description: err.message, variant: 'warning' })
    } finally {
      setSearching(false)
    }
  }

  const handleWithdraw = async () => {
    if (!withdrawTarget) return
    setWithdrawing(true)
    try {
      await applicationCenterApi.withdrawApplication(withdrawTarget.id)
      showToast(`Application ${withdrawTarget.applicationNumber} withdrawn`, { variant: 'success' })
      setWithdrawTarget(null)
      if (tracked?.id === withdrawTarget.id) setTracked(null)
      await loadMine()
    } catch (err: any) {
      showToast('Withdraw failed', { description: err.message, variant: 'error' })
    } finally {
      setWithdrawing(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Track My Applications | Mavrista Technologies</title>
      </Helmet>

      <section className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 text-sm text-teal-300 hover:text-teal-200 mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> Application Center
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Application Tracking</h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Track status updates privately using your authenticated account and unique Application ID. Other applicants&apos; records are never accessible.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-navy-950 py-14 min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Lookup by ID */}
          <Card>
            <CardHeader>
              <CardTitle>Verify by Application ID</CardTitle>
              <CardDescription>
                Enter an Application ID submitted from your account (e.g. APP-20261224-XXXXXX).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleTrackSearch} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="Enter your Application ID (e.g. APP-20261224-A1B2C3)"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-navy-950 border border-slate-200 dark:border-slate-700 text-sm font-mono"
                />
                <Button type="submit" size="md" disabled={searching}>
                  <FileSearch className="w-4 h-4" />
                  {searching ? 'Checking...' : 'Track Status'}
                </Button>
              </form>

              {tracked && (
                <div className="p-4 rounded-xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono font-bold text-teal-700 dark:text-teal-300">
                      {tracked.applicationNumber}
                    </p>
                    <Badge variant={statusVariant(tracked.status)}>{tracked.status}</Badge>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {tracked.preferredDomain} · {tracked.pathway.replace(/_/g, ' ')}
                  </p>
                  <p className="text-xs text-slate-500">
                    Applicant: {tracked.fullName} ({tracked.email})
                    {tracked.submittedAt ? ` · Submitted ${new Date(tracked.submittedAt).toLocaleDateString()}` : ''}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Applications List */}
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
              Your Applications ({applications.length})
            </h2>
            {loading ? (
              <LoadingState label="Loading your applications..." />
            ) : error ? (
              <ErrorState message={error} onRetry={loadMine} />
            ) : applications.length === 0 ? (
              <EmptyState
                title="No applications submitted yet"
                description="Visit the Application Center to apply for an internship, experienced role, or international track."
              />
            ) : (
              <div className="space-y-4">
                {applications.map((app) => (
                  <Card key={app.id}>
                    <CardContent className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-teal-600 dark:text-teal-400">
                            {app.applicationNumber}
                          </span>
                          <Badge variant={statusVariant(app.status)}>{app.status}</Badge>
                          <Badge variant="neutral">{app.pathway.replace(/_/g, ' ')}</Badge>
                        </div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {app.preferredDomain}
                          {app.internshipDuration ? ` · ${app.internshipDuration}` : ''}
                        </p>
                        <p className="text-xs text-slate-500">
                          Updated {new Date(app.updatedAt).toLocaleString()}
                          {app.acknowledgmentStatus ? ` · Email Ack: ${app.acknowledgmentStatus}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {app.status === 'DRAFT' && (
                          <Link to={`/applications/${PATHWAY_SLUG_MAP[app.pathway]}`}>
                            <Button size="sm">Resume Draft</Button>
                          </Link>
                        )}
                        {app.hasResume && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => applicationCenterApi.downloadOwnFile(app.id, 'resume')}
                          >
                            <Download className="w-3.5 h-3.5" /> Resume
                          </Button>
                        )}
                        {['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'ON_HOLD', 'SHORTLISTED'].includes(app.status) && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setWithdrawTarget(app)}
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-rose-500" /> Withdraw
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        onConfirm={handleWithdraw}
        title="Withdraw Application?"
        description={`Withdraw application ${withdrawTarget?.applicationNumber}? This marks the application as WITHDRAWN.`}
        confirmLabel="Withdraw"
        danger
        loading={withdrawing}
      />
    </>
  )
}
