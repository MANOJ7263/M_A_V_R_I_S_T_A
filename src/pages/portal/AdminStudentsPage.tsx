import { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Download, Eye, Save, ShieldOff, ShieldCheck, UserCheck } from 'lucide-react'
import {
  studentPortalApi,
  type AdminStudentDetail,
  type StudentProfileDetail,
} from '@/services/studentPortalApi'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { Input, Textarea } from '@/components/ui/FormFields'
import { Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/States'

export default function AdminStudentsPage() {
  const { showToast } = useToast()
  const [students, setStudents] = useState<StudentProfileDetail[]>([])
  const [batches, setBatches] = useState<Array<{ id: string; batchCode: string; name: string }>>([])
  const [coordinators, setCoordinators] = useState<Array<{ id: string; fullName: string; email: string }>>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [batchFilter, setBatchFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [detail, setDetail] = useState<AdminStudentDetail | null>(null)
  const [editForm, setEditForm] = useState({
    internshipDomain: '',
    internshipDuration: '',
    applicationStatus: '',
    collegeName: '',
    degree: '',
    branchDepartment: '',
    internalNotes: '',
    reviewerNotes: '',
  })
  const [assignBatchId, setAssignBatchId] = useState('')
  const [assignStartDate, setAssignStartDate] = useState('')
  const [assignEndDate, setAssignEndDate] = useState('')
  const [assignCoordId, setAssignCoordId] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await studentPortalApi.listAdminStudents({ search, batchId: batchFilter, status: statusFilter })
      setStudents(res.content)
    } catch (err: any) {
      setError(err.message || 'Failed to load student profiles.')
    } finally {
      setLoading(false)
    }
  }, [search, batchFilter, statusFilter])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    studentPortalApi.listAdminBatchesForStudents().then(setBatches).catch(() => {})
    studentPortalApi.listCoordinators().then(setCoordinators).catch(() => {})
  }, [])

  const openDetail = async (profileId: string) => {
    try {
      const d = await studentPortalApi.getAdminStudentDetail(profileId)
      setDetail(d)
      setEditForm({
        internshipDomain: d.profile.internshipDomain ?? '',
        internshipDuration: d.profile.internshipDuration ?? '',
        applicationStatus: d.profile.applicationStatus ?? '',
        collegeName: d.profile.collegeName ?? '',
        degree: d.profile.degree ?? '',
        branchDepartment: d.profile.branchDepartment ?? '',
        internalNotes: d.internalNotes ?? '',
        reviewerNotes: d.reviewerNotes ?? '',
      })
      setAssignBatchId(d.profile.assignedBatchId ?? '')
      setAssignStartDate(d.profile.startDate ?? '')
      setAssignEndDate(d.profile.endDate ?? '')
      setAssignCoordId('')
    } catch (err: any) {
      showToast('Could not open profile', { description: err.message, variant: 'error' })
    }
  }

  const handleSaveStudent = async () => {
    if (!detail?.profile.id) return
    setSaving(true)
    try {
      const updated = await studentPortalApi.updateAdminStudent(detail.profile.id, editForm)
      setDetail(updated)
      showToast('Student record & notes updated', { variant: 'success' })
      await load()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleAssignBatch = async () => {
    if (!detail?.profile.id || !assignBatchId) return
    setSaving(true)
    try {
      const updated = await studentPortalApi.assignStudentBatch(detail.profile.id, {
        batchId: assignBatchId,
        startDate: assignStartDate || undefined,
        endDate: assignEndDate || undefined,
      })
      setDetail(updated)
      showToast('Batch assigned', { variant: 'success' })
      await load()
    } catch (err: any) {
      showToast('Batch assignment failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleAssignCoordinator = async () => {
    if (!detail?.profile.id || !assignCoordId) return
    setSaving(true)
    try {
      const updated = await studentPortalApi.assignStudentCoordinator(detail.profile.id, assignCoordId)
      setDetail(updated)
      showToast('Coordinator assigned', { variant: 'success' })
      await load()
    } catch (err: any) {
      showToast('Assignment failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleToggleAccount = async () => {
    if (!detail?.profile.id) return
    setSaving(true)
    try {
      const updated = await studentPortalApi.setStudentAccountActive(detail.profile.id, !detail.profile.accountActive)
      setDetail(updated)
      showToast(updated.profile.accountActive ? 'Account activated' : 'Account deactivated', { variant: 'success' })
      await load()
    } catch (err: any) {
      showToast('Action failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const columns: DataTableColumn<StudentProfileDetail>[] = [
    {
      key: 'student',
      header: 'Student',
      sortable: true,
      sortValue: (r) => r.firstName + r.lastName,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">
            {r.firstName} {r.lastName}
          </p>
          <p className="text-xs text-slate-500">{r.studentCode || '-'} · {r.email}</p>
        </div>
      ),
    },
    {
      key: 'academic',
      header: 'Academic & Domain',
      render: (r) => (
        <div>
          <p className="text-sm font-medium">{r.internshipDomain || '-'}</p>
          <p className="text-xs text-slate-500 truncate max-w-[220px]">{r.collegeName || '-'}</p>
        </div>
      ),
    },
    {
      key: 'batch',
      header: 'Batch / Coordinator',
      render: (r) => (
        <div className="text-xs">
          <p className="font-semibold">{r.assignedBatchCode || 'Unassigned'}</p>
          <p className="text-slate-500">{r.coordinatorName || '-'}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          <Badge variant="info">{r.applicationStatus}</Badge>
          <Badge variant={r.accountActive ? 'available' : 'danger'}>
            {r.accountActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        r.id ? (
          <Button size="sm" variant="outline" onClick={() => openDetail(r.id!)}>
            <Eye className="w-3.5 h-3.5" /> Manage
          </Button>
        ) : null,
    },
  ]

  return (
    <>
      <Helmet>
        <title>Student Directory | Mavrista Portal</title>
      </Helmet>

      <DashboardShell
        title="Student Profile Management"
        subtitle="Search students, edit academic/internship details, assign batches & coordinators, add notes, and manage access"
      >
        <div className="grid sm:grid-cols-3 gap-3 mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, student ID, or college..."
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          />
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          >
            <option value="ALL">All Batches</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>{b.batchCode} — {b.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="ONBOARDED">Onboarded</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <DataTable
            data={students}
            columns={columns}
            keyExtractor={(r) => r.userId}
            loading={loading}
            emptyTitle="No student profiles found"
            emptyDescription="Completed student profiles appear here."
          />
        )}
      </DashboardShell>

      {/* Detail & Admin Actions Modal */}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `${detail.profile.firstName} ${detail.profile.lastName} (${detail.profile.studentCode || ''})` : 'Student Profile'}
        maxWidthClassName="max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        {detail && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap gap-2">
                <Badge variant="info">{detail.profile.applicationStatus}</Badge>
                <Badge variant={detail.profile.accountActive ? 'available' : 'danger'}>
                  {detail.profile.accountActive ? 'Account Active' : 'Account Deactivated'}
                </Badge>
                <Badge variant="neutral">Completion: {detail.profile.profileCompletionPercent}%</Badge>
              </div>
              <div className="flex gap-2">
                {detail.profile.hasResume && detail.profile.id && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => studentPortalApi.downloadAdminStudentFile(detail.profile.id!, 'resume', detail.profile.firstName)}
                  >
                    <Download className="w-3.5 h-3.5" /> Resume
                  </Button>
                )}
                <Button size="sm" variant="outline" disabled={saving} onClick={handleToggleAccount}>
                  {detail.profile.accountActive ? <ShieldOff className="w-3.5 h-3.5 text-rose-500" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />}
                  {detail.profile.accountActive ? 'Deactivate Account' : 'Reactivate'}
                </Button>
              </div>
            </div>

            {/* Assign Batch & Coordinator */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <p className="text-xs font-semibold uppercase text-slate-500">Assign Batch &amp; Dates</p>
                <select
                  value={assignBatchId}
                  onChange={(e) => setAssignBatchId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                >
                  <option value="">Select batch...</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.batchCode} — {b.name}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Start" type="date" value={assignStartDate} onChange={(e) => setAssignStartDate(e.target.value)} />
                  <Input label="End" type="date" value={assignEndDate} onChange={(e) => setAssignEndDate(e.target.value)} />
                </div>
                <Button size="sm" variant="outline" disabled={!assignBatchId || saving} onClick={handleAssignBatch}>
                  Assign Batch
                </Button>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <p className="text-xs font-semibold uppercase text-slate-500">Assign Coordinator</p>
                <p className="text-xs text-slate-500">Current: <strong>{detail.profile.coordinatorName || 'Unassigned'}</strong></p>
                <select
                  value={assignCoordId}
                  onChange={(e) => setAssignCoordId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                >
                  <option value="">Select coordinator...</option>
                  {coordinators.map((c) => (
                    <option key={c.id} value={c.id}>{c.fullName} ({c.email})</option>
                  ))}
                </select>
                <Button size="sm" variant="outline" disabled={!assignCoordId || saving} onClick={handleAssignCoordinator}>
                  <UserCheck className="w-3.5 h-3.5" /> Assign Coordinator
                </Button>
              </div>
            </div>

            {/* Edit Permitted Info & Internal Notes */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Edit Permitted Details &amp; Internal Notes</p>
              <div className="grid sm:grid-cols-3 gap-3">
                <Input label="Internship Domain" value={editForm.internshipDomain} onChange={(e) => setEditForm((f) => ({ ...f, internshipDomain: e.target.value }))} />
                <Input label="Duration" value={editForm.internshipDuration} onChange={(e) => setEditForm((f) => ({ ...f, internshipDuration: e.target.value }))} />
                <Input label="Application Status" value={editForm.applicationStatus} onChange={(e) => setEditForm((f) => ({ ...f, applicationStatus: e.target.value }))} />
                <Input label="College" value={editForm.collegeName} onChange={(e) => setEditForm((f) => ({ ...f, collegeName: e.target.value }))} />
                <Input label="Degree" value={editForm.degree} onChange={(e) => setEditForm((f) => ({ ...f, degree: e.target.value }))} />
                <Input label="Department" value={editForm.branchDepartment} onChange={(e) => setEditForm((f) => ({ ...f, branchDepartment: e.target.value }))} />
              </div>
              <Textarea label="Admin Internal Notes (Hidden from Student)" rows={2} value={editForm.internalNotes} onChange={(e) => setEditForm((f) => ({ ...f, internalNotes: e.target.value }))} />
              <Button size="sm" disabled={saving} onClick={handleSaveStudent}>
                <Save className="w-4 h-4" /> Save Changes &amp; Notes
              </Button>
            </div>

            {/* Activity */}
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <p className="font-semibold uppercase text-slate-400">Recent Submissions ({detail.recentSubmissions.length})</p>
                {detail.recentSubmissions.length === 0 ? (
                  <p className="text-slate-500">No submissions yet.</p>
                ) : (
                  detail.recentSubmissions.slice(0, 5).map((s) => (
                    <p key={s.id}>{s.taskTitle} v{s.versionNumber} — <strong>{s.status}</strong></p>
                  ))
                )}
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <p className="font-semibold uppercase text-slate-400">Recent Logins ({detail.recentLogins.length})</p>
                {detail.recentLogins.length === 0 ? (
                  <p className="text-slate-500">No recent logins.</p>
                ) : (
                  detail.recentLogins.slice(0, 5).map((l) => (
                    <p key={l.id}>{l.success ? 'OK' : 'FAIL'} · {l.ipAddress || '-'} · {new Date(l.createdAt).toLocaleDateString()}</p>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
