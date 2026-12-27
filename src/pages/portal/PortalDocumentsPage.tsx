import { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Award, Plus, RefreshCw } from 'lucide-react'
import { apiRequest } from '@/services/apiClient'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/States'

interface DocumentRow {
  id: string
  studentEmail: string
  studentName: string
  batchName?: string | null
  documentType: string
  documentNumber: string
  verificationCode: string
  title: string
  issuedByEmail: string
  issuedAt: string
  revoked: boolean
}

export default function PortalDocumentsPage() {
  const { hasPermission, hasRole } = useAuth()
  const { showToast } = useToast()
  const canIssue = hasPermission('DOCUMENT_ISSUE') || hasRole('ROLE_SUPER_ADMIN', 'ROLE_TRAINER')

  const [docs, setDocs] = useState<DocumentRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [studentEmail, setStudentEmail] = useState('')
  const [documentType, setDocumentType] = useState('CERTIFICATE')
  const [title, setTitle] = useState('')
  const [issuing, setIssuing] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setDocs(await apiRequest<DocumentRow[]>('/portal/documents'))
    } catch (err: any) {
      setError(err.message || 'Unable to load documents.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault()
    setIssuing(true)
    try {
      await apiRequest('/portal/documents', {
        method: 'POST',
        body: JSON.stringify({ studentEmail, documentType, title }),
      })
      showToast('Document Issued', { variant: 'success' })
      setStudentEmail('')
      setTitle('')
      load()
    } catch (err: any) {
      showToast('Failed to issue', { description: err.message, variant: 'error' })
    } finally {
      setIssuing(false)
    }
  }

  const toggleRevoke = async (d: DocumentRow) => {
    try {
      await apiRequest(`/portal/documents/${d.id}/revoke`, {
        method: 'PATCH',
        body: JSON.stringify({ revoked: !d.revoked }),
      })
      showToast(d.revoked ? 'Document Restored' : 'Document Revoked', { variant: 'success' })
      load()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    }
  }

  return (
    <>
      <Helmet>
        <title>Documents &amp; Certificates | Mavrista Portal</title>
      </Helmet>
      <DashboardShell
        title="Documents & Certificates"
        subtitle="Issue, verify, and manage offer letters, ID cards, and internship certificates"
        actions={
          <Button size="sm" variant="outline" onClick={load}>
            <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
          </Button>
        }
      >
        {loading ? (
          <LoadingState label="Loading documents..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {canIssue && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Issue New Document</CardTitle>
                  <CardDescription>Generates a unique document ID and verification code.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleIssue} className="space-y-3">
                    <input
                      type="email"
                      required
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      placeholder="Student email"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                    />
                    <select
                      value={documentType}
                      onChange={(e) => setDocumentType(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                    >
                      <option value="OFFER_LETTER">Offer Letter</option>
                      <option value="ID_CARD">Internship ID Card</option>
                      <option value="CERTIFICATE">Completion Certificate</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Document title"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                    />
                    <Button type="submit" disabled={issuing} className="w-full">
                      <Plus className="w-4 h-4 mr-1.5" /> {issuing ? 'Issuing...' : 'Issue Document'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card className={canIssue ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Award className="w-4 h-4 text-teal-600" /> Issued Documents ({docs.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {docs.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">No documents have been issued yet.</p>
                ) : (
                  docs.map((d) => (
                    <div key={d.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="info">{d.documentType.replace(/_/g, ' ')}</Badge>
                          <Badge variant={d.revoked ? 'danger' : 'success'}>{d.revoked ? 'REVOKED' : 'VALID'}</Badge>
                          <span className="font-mono text-xs text-slate-500">{d.documentNumber}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{d.title}</p>
                        <p className="text-xs text-slate-500">
                          {d.studentName} ({d.studentEmail}) · Verify: <span className="font-mono">{d.verificationCode}</span>
                        </p>
                      </div>
                      {canIssue && (
                        <Button size="sm" variant={d.revoked ? 'outline' : 'danger'} onClick={() => toggleRevoke(d)}>
                          {d.revoked ? 'Restore' : 'Revoke'}
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </DashboardShell>
    </>
  )
}
