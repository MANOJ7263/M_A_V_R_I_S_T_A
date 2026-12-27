import { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Download, ExternalLink, Eye, FileDown, Save, UserCheck } from 'lucide-react'
import {
  applicationCenterApi,
  type AdminApplicationResponse,
  type ApplicationStatus,
  type StaffReviewer,
} from '@/services/applicationCenterApi'
import { programsApi } from '@/services/programsApi'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { Textarea } from '@/components/ui/FormFields'
import { Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/States'

const STATUS_OPTIONS: ApplicationStatus[] = [
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'APPROVED',
  'REJECTED',
  'ON_HOLD',
  'WITHDRAWN',
]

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

export default function AdminApplicationsPage() {
  const { showToast } = useToast()
  const [applications, setApplications] = useState<AdminApplicationResponse[]>([])
  const [reviewers, setReviewers] = useState<StaffReviewer[]>([])
  const [domains, setDomains] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Filters
  const [pathwayFilter, setPathwayFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [domainFilter, setDomainFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  // Selected applicant detail modal
  const [selected, setSelected] = useState<AdminApplicationResponse | null>(null)
  const [notesDraft, setNotesDraft] = useState('')
  const [reviewerIdDraft, setReviewerIdDraft] = useState('')
  const [statusDraft, setStatusDraft] = useState<ApplicationStatus>('UNDER_REVIEW')
  const [statusNote, setStatusNote] = useState('')
  const [sendEmail, setSendEmail] = useState(true)

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await applicationCenterApi.listAdminApplications({
        pathway: pathwayFilter,
        status: statusFilter,
        domain: domainFilter,
        search,
        size: 100,
      })
      setApplications(res.content)
      if (selected) {
        const updated = res.content.find((a) => a.id === selected.id)
        if (updated) setSelected(updated)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load applications.')
    } finally {
      setLoading(false)
    }
  }, [pathwayFilter, statusFilter, domainFilter, search, selected?.id])

  useEffect(() => {
    loadApplications()
  }, [pathwayFilter, statusFilter, domainFilter, search])

  useEffect(() => {
    applicationCenterApi.listReviewers().then(setReviewers).catch(() => {})
    programsApi
      .listPublicPrograms()
      .then((list) => setDomains(Array.from(new Set(list.map((d) => d.title)))))
      .catch(() => {})
  }, [])

  const openDetailModal = (app: AdminApplicationResponse) => {
    setSelected(app)
    setNotesDraft(app.internalNotes ?? '')
    setReviewerIdDraft(app.assignedReviewerId ?? '')
    setStatusDraft(app.status)
    setStatusNote('')
    setSendEmail(app.status === 'APPROVED' || app.status === 'REJECTED')
  }

  const handleAssignReviewer = async () => {
    if (!selected || !reviewerIdDraft) return
    setSaving(true)
    try {
      const updated = await applicationCenterApi.assignReviewer(selected.id, reviewerIdDraft)
      setSelected(updated)
      showToast('HR Reviewer assigned', { variant: 'success' })
      await loadApplications()
    } catch (err: any) {
      showToast('Assignment failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveNotes = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await applicationCenterApi.updateInternalNotes(selected.id, notesDraft)
      setSelected(updated)
      showToast('Internal notes saved', { variant: 'success' })
      await loadApplications()
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateStatus = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await applicationCenterApi.updateStatus(selected.id, statusDraft, statusNote, sendEmail)
      setSelected(updated)
      setNotesDraft(updated.internalNotes ?? '')
      setStatusNote('')
      showToast(`Status updated to ${statusDraft}`, { variant: 'success' })
      await loadApplications()
    } catch (err: any) {
      showToast('Status update failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleExport = async () => {
    try {
      await applicationCenterApi.exportCsv({
        pathway: pathwayFilter,
        status: statusFilter,
        domain: domainFilter,
        search,
      })
      showToast('CSV exported', { variant: 'success' })
    } catch (err: any) {
      showToast('Export failed', { description: err.message, variant: 'error' })
    }
  }

  const columns: DataTableColumn<AdminApplicationResponse>[] = [
    {
      key: 'app',
      header: 'Application ID',
      sortable: true,
      sortValue: (r) => r.applicationNumber,
      render: (r) => (
        <div>
          <p className="font-mono text-xs font-bold text-teal-600 dark:text-teal-400">{r.applicationNumber}</p>
          <p className="text-[11px] text-slate-500">{r.pathway.replace(/_/g, ' ')}</p>
        </div>
      ),
    },
    {
      key: 'applicant',
      header: 'Applicant',
      sortable: true,
      sortValue: (r) => r.fullName,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{r.fullName}</p>
          <p className="text-xs text-slate-500">{r.email} · {r.mobileNumber}</p>
        </div>
      ),
    },
    {
      key: 'domain',
      header: 'Preferred Domain',
      render: (r) => (
        <div>
          <p className="text-sm font-medium">{r.preferredDomain}</p>
          <p className="text-xs text-slate-500">{r.internshipDuration || r.targetRole || ''}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge variant={statusVariant(r.status)}>{r.status}</Badge>,
    },
    {
      key: 'reviewer',
      header: 'HR Reviewer',
      render: (r) =>
        r.assignedReviewerName ? (
          <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{r.assignedReviewerName}</span>
        ) : (
          <span className="text-xs text-slate-400">Unassigned</span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openDetailModal(r)}>
            <Eye className="w-3.5 h-3.5" /> Review
          </Button>
          {r.hasResume && (
            <Button
              size="sm"
              variant="ghost"
              title="Download Resume"
              onClick={() => applicationCenterApi.downloadApplicantFile(r.id, 'resume', r.fullName)}
            >
              <Download className="w-3.5 h-3.5 text-teal-600" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Applications & Onboarding | Mavrista Portal</title>
      </Helmet>

      <DashboardShell
        title="Application Center Management"
        subtitle="Review Student, Experienced Job, and International applications, assign HR reviewers, manage statuses, and export data"
        actions={
          <Button size="sm" variant="outline" onClick={handleExport}>
            <FileDown className="w-4 h-4" /> Export CSV
          </Button>
        }
      >
        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or APP ID..."
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          />
          <select
            value={pathwayFilter}
            onChange={(e) => setPathwayFilter(e.target.value)}
            aria-label="Filter by pathway"
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          >
            <option value="ALL">All Pathways</option>
            <option value="STUDENT_INTERNSHIP">Student / Fresher Internship</option>
            <option value="EXPERIENCED_JOB">Experienced Candidate / Jobs</option>
            <option value="INTERNATIONAL">International Applicant</option>
          </select>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            aria-label="Filter by domain"
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          >
            <option value="ALL">All Domains</option>
            {domains.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={loadApplications} />
        ) : (
          <DataTable
            data={applications}
            columns={columns}
            keyExtractor={(r) => r.id}
            loading={loading}
            emptyTitle="No matching applications"
            emptyDescription="Adjust filters or wait for new applicant submissions."
          />
        )}
      </DashboardShell>

      {/* Applicant Details & Review Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.applicationNumber} — ${selected.fullName}` : 'Applicant Details'}
        maxWidthClassName="max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap gap-2">
                <Badge variant={statusVariant(selected.status)}>{selected.status}</Badge>
                <Badge variant="neutral">{selected.pathway.replace(/_/g, ' ')}</Badge>
                {selected.emailVerified && <Badge variant="available">Email Verified</Badge>}
              </div>
              <div className="flex gap-2">
                {selected.hasResume && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => applicationCenterApi.downloadApplicantFile(selected.id, 'resume', selected.fullName)}
                  >
                    <Download className="w-3.5 h-3.5" /> Resume
                  </Button>
                )}
                {selected.hasSupportingDoc && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      applicationCenterApi.downloadApplicantFile(selected.id, 'supporting', selected.fullName)
                    }
                  >
                    <Download className="w-3.5 h-3.5" /> Supporting Doc
                  </Button>
                )}
              </div>
            </div>

            {/* Structured Applicant Info */}
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <p className="text-xs font-semibold uppercase text-slate-400">Personal</p>
                <p><strong>Email:</strong> {selected.email}</p>
                <p><strong>Mobile:</strong> {selected.mobileNumber}</p>
                <p><strong>Location:</strong> {selected.currentLocation}{selected.country ? `, ${selected.country}` : ''}</p>
                {selected.timezone && <p><strong>Timezone:</strong> {selected.timezone}</p>}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <p className="text-xs font-semibold uppercase text-slate-400">Academic / Experience</p>
                {selected.collegeName && <p><strong>College:</strong> {selected.collegeName}</p>}
                {selected.degree && <p><strong>Degree:</strong> {selected.degree} ({selected.department || '-'})</p>}
                {selected.graduationYear && <p><strong>Graduation:</strong> {selected.graduationYear} · {selected.academicStatus}</p>}
                {selected.targetRole && <p><strong>Target Role:</strong> {selected.targetRole} ({selected.yearsExperience ?? 0} yrs)</p>}
                {selected.currentCompany && <p><strong>Company:</strong> {selected.currentCompany}</p>}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <p className="text-xs font-semibold uppercase text-slate-400">Preferences</p>
                <p><strong>Domain:</strong> {selected.preferredDomain}</p>
                {selected.preferredTechnology && <p><strong>Tech:</strong> {selected.preferredTechnology}</p>}
                {selected.internshipDuration && <p><strong>Duration:</strong> {selected.internshipDuration}</p>}
                {selected.experienceLevel && <p><strong>Level:</strong> {selected.experienceLevel}</p>}
                {selected.availableStartDate && <p><strong>Start Date:</strong> {selected.availableStartDate}</p>}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <p className="text-xs font-semibold uppercase text-slate-400">Technical &amp; Links</p>
                {selected.skills && <p><strong>Skills:</strong> {selected.skills}</p>}
                {selected.programmingLanguages && <p><strong>Languages:</strong> {selected.programmingLanguages}</p>}
                <div className="flex flex-wrap gap-3 pt-1">
                  {selected.githubUrl && (
                    <a href={selected.githubUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-teal-600 inline-flex items-center gap-1 underline">
                      GitHub <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {selected.linkedinUrl && (
                    <a href={selected.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-teal-600 inline-flex items-center gap-1 underline">
                      LinkedIn <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {selected.portfolioUrl && (
                    <a href={selected.portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-teal-600 inline-flex items-center gap-1 underline">
                      Portfolio <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {selected.statementOfPurpose && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-sm">
                <p className="text-xs font-semibold uppercase text-slate-400 mb-1">Statement of Purpose</p>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">{selected.statementOfPurpose}</p>
              </div>
            )}

            {/* Assign HR Reviewer */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-sm font-semibold">Assign HR Reviewer</p>
              <div className="flex flex-wrap gap-2">
                <select
                  value={reviewerIdDraft}
                  onChange={(e) => setReviewerIdDraft(e.target.value)}
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  <option value="">Select reviewer...</option>
                  {reviewers.map((rev) => (
                    <option key={rev.id} value={rev.id}>
                      {rev.fullName} ({rev.roles} · {rev.email})
                    </option>
                  ))}
                </select>
                <Button size="sm" variant="outline" disabled={!reviewerIdDraft || saving} onClick={handleAssignReviewer}>
                  <UserCheck className="w-4 h-4" /> Assign
                </Button>
              </div>
            </div>

            {/* Internal Notes */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <Textarea
                label="Internal Review Notes (Admin/HR Only — Never visible to applicants)"
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
              />
              <Button size="sm" variant="outline" disabled={saving} onClick={handleSaveNotes}>
                <Save className="w-4 h-4" /> Save Notes
              </Button>
            </div>

            {/* Change Status & Email Decision */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-sm font-semibold">Change Application Status &amp; Notify</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value as ApplicationStatus)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendEmail}
                    onChange={(e) => setSendEmail(e.target.checked)}
                  />
                  Send status / decision email (auto-sent for Approved/Rejected)
                </label>
              </div>
              <Textarea
                label="Optional Applicant Feedback / Decision Note"
                rows={2}
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Reason or next steps included in decision email & status log"
              />
              <div className="flex justify-end">
                <Button size="sm" disabled={saving} onClick={handleUpdateStatus}>
                  Update Application Status
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
