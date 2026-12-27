import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Archive, Edit3, Eye, Plus } from 'lucide-react'
import {
  INQUIRY_STATUS_OPTIONS,
  SERVICE_CATEGORIES,
  servicesApi,
  type InquiryStatus,
  type ItServiceOffering,
  type ItServicePayload,
  type ServiceInquiryItem,
  type StaffAssignee,
} from '@/services/servicesApi'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { Input, Select, Textarea } from '@/components/ui/FormFields'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/States'

const INQUIRY_STATUS_VARIANT: Record<InquiryStatus, 'info' | 'warning' | 'success' | 'danger' | 'neutral'> = {
  NEW: 'info',
  CONTACTED: 'warning',
  DISCUSSION: 'warning',
  QUOTATION_SENT: 'info',
  APPROVED: 'success',
  REJECTED: 'danger',
  COMPLETED: 'success',
}

const EMPTY_SERVICE_FORM: ItServicePayload = {
  title: '',
  slug: '',
  category: 'Website Development',
  summary: '',
  description: '',
  deliverables: '',
  iconName: 'Briefcase',
  imageUrl: '',
  technologies: '',
  problemStatement: '',
  benefits: '',
  features: '',
  processSteps: '',
  faqs: '',
  startingPriceInr: undefined,
  active: true,
}

export default function AdminServicesPage() {
  const { showToast } = useToast()
  const [tab, setTab] = useState<'services' | 'inquiries'>('services')

  // Services state
  const [services, setServices] = useState<ItServiceOffering[]>([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState('')

  // Service create/edit modal
  const [serviceModalOpen, setServiceModalOpen] = useState(false)
  const [editingService, setEditingService] = useState<ItServiceOffering | null>(null)
  const [serviceForm, setServiceForm] = useState<ItServicePayload>(EMPTY_SERVICE_FORM)
  const [serviceErrors, setServiceErrors] = useState<Record<string, string>>({})
  const [savingService, setSavingService] = useState(false)

  // Archive service confirmation
  const [archiveTargetService, setArchiveTargetService] = useState<ItServiceOffering | null>(null)
  const [archivingService, setArchivingService] = useState(false)

  // Inquiries state
  const [inquiries, setInquiries] = useState<ServiceInquiryItem[]>([])
  const [assignees, setAssignees] = useState<StaffAssignee[]>([])
  const [inquiriesLoading, setInquiriesLoading] = useState(true)
  const [inquiriesError, setInquiriesError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('')

  // Inquiry inspect/status/assign modal
  const [selectedInquiry, setSelectedInquiry] = useState<ServiceInquiryItem | null>(null)
  const [nextStatus, setNextStatus] = useState<InquiryStatus>('NEW')
  const [nextAssigneeId, setNextAssigneeId] = useState<string>('')
  const [updatingInquiry, setUpdatingInquiry] = useState(false)

  // Archive inquiry confirmation
  const [archiveTargetInquiry, setArchiveTargetInquiry] = useState<ServiceInquiryItem | null>(null)
  const [archivingInquiry, setArchivingInquiry] = useState(false)

  const loadServices = useCallback(async () => {
    setServicesLoading(true)
    setServicesError(null)
    try {
      const res = await servicesApi.listAdminServices({ size: 100 })
      setServices(res.content)
    } catch (err: any) {
      setServicesError(err.message || 'Failed to load IT services.')
    } finally {
      setServicesLoading(false)
    }
  }, [])

  const loadInquiries = useCallback(async () => {
    setInquiriesLoading(true)
    setInquiriesError(null)
    try {
      const [inqRes, staffRes] = await Promise.all([
        servicesApi.listAdminInquiries({ size: 100 }),
        servicesApi.listStaffAssignees(),
      ])
      setInquiries(inqRes.content)
      setAssignees(staffRes)
    } catch (err: any) {
      setInquiriesError(err.message || 'Failed to load client inquiries.')
    } finally {
      setInquiriesLoading(false)
    }
  }, [])

  useEffect(() => {
    loadServices()
    loadInquiries()
  }, [loadServices, loadInquiries])

  const openCreateModal = () => {
    setEditingService(null)
    setServiceForm(EMPTY_SERVICE_FORM)
    setServiceErrors({})
    setServiceModalOpen(true)
  }

  const openEditModal = (item: ItServiceOffering) => {
    setEditingService(item)
    setServiceForm({
      title: item.title,
      slug: item.slug,
      category: item.category,
      summary: item.summary,
      description: item.description,
      deliverables: item.deliverables ?? '',
      iconName: item.iconName ?? 'Briefcase',
      imageUrl: item.imageUrl ?? '',
      technologies: item.technologies ?? '',
      problemStatement: item.problemStatement ?? '',
      benefits: item.benefits ?? '',
      features: item.features ?? '',
      processSteps: item.processSteps ?? '',
      faqs: item.faqs ?? '',
      startingPriceInr: item.startingPriceInr ?? undefined,
      active: item.active,
    })
    setServiceErrors({})
    setServiceModalOpen(true)
  }

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!serviceForm.title.trim()) errs.title = 'Title is required.'
    if (!serviceForm.category.trim()) errs.category = 'Category is required.'
    if (!serviceForm.summary.trim()) errs.summary = 'Summary is required.'
    if (!serviceForm.description.trim()) errs.description = 'Description is required.'
    if (Object.keys(errs).length > 0) {
      setServiceErrors(errs)
      return
    }

    setSavingService(true)
    setServiceErrors({})
    try {
      if (editingService) {
        await servicesApi.updateService(editingService.id, serviceForm)
        showToast('IT service updated', { variant: 'success' })
      } else {
        await servicesApi.createService(serviceForm)
        showToast('IT service created', { variant: 'success' })
      }
      setServiceModalOpen(false)
      await loadServices()
    } catch (err: any) {
      if (err.fieldErrors) setServiceErrors(err.fieldErrors)
      showToast('Failed to save service', { description: err.message, variant: 'error' })
    } finally {
      setSavingService(false)
    }
  }

  const handleConfirmArchiveService = async () => {
    if (!archiveTargetService) return
    setArchivingService(true)
    try {
      await servicesApi.archiveService(archiveTargetService.id)
      showToast('IT service archived', { variant: 'success' })
      setArchiveTargetService(null)
      await loadServices()
    } catch (err: any) {
      showToast('Archive failed', { description: err.message, variant: 'error' })
    } finally {
      setArchivingService(false)
    }
  }

  const handleSaveInquiryWorkflow = async () => {
    if (!selectedInquiry) return
    setUpdatingInquiry(true)
    try {
      if (nextStatus !== selectedInquiry.status) {
        await servicesApi.updateInquiryStatus(selectedInquiry.id, nextStatus)
      }
      if ((nextAssigneeId || null) !== (selectedInquiry.assignedToId || null)) {
        await servicesApi.assignInquiry(selectedInquiry.id, nextAssigneeId || null)
      }
      showToast('Inquiry workflow updated', { variant: 'success' })
      setSelectedInquiry(null)
      await loadInquiries()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    } finally {
      setUpdatingInquiry(false)
    }
  }

  const handleConfirmArchiveInquiry = async () => {
    if (!archiveTargetInquiry) return
    setArchivingInquiry(true)
    try {
      await servicesApi.archiveInquiry(archiveTargetInquiry.id)
      showToast('Inquiry archived', { variant: 'success' })
      setArchiveTargetInquiry(null)
      await loadInquiries()
    } catch (err: any) {
      showToast('Archive failed', { description: err.message, variant: 'error' })
    } finally {
      setArchivingInquiry(false)
    }
  }

  const filteredServices = useMemo(() => {
    if (!categoryFilter) return services
    return services.filter((s) => s.category === categoryFilter)
  }, [services, categoryFilter])

  const filteredInquiries = useMemo(() => {
    if (!statusFilter) return inquiries
    return inquiries.filter((i) => i.status === statusFilter)
  }, [inquiries, statusFilter])

  const categoryOptions = useMemo(() => {
    const cats = Array.from(new Set([...SERVICE_CATEGORIES, ...services.map((s) => s.category)]))
    return [{ label: 'All Categories', value: '' }, ...cats.map((c) => ({ label: c, value: c }))]
  }, [services])

  const serviceColumns: DataTableColumn<ItServiceOffering>[] = [
    {
      key: 'title',
      header: 'Service Title',
      sortable: true,
      sortValue: (r) => r.title.toLowerCase(),
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{r.title}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">/services/{r.slug}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      sortValue: (r) => r.category.toLowerCase(),
      render: (r) => <Badge variant="neutral">{r.category}</Badge>,
    },
    {
      key: 'price',
      header: 'Starting Price',
      sortable: true,
      sortValue: (r) => r.startingPriceInr ?? 0,
      render: (r) =>
        r.startingPriceInr != null ? `₹${Number(r.startingPriceInr).toLocaleString('en-IN')}` : 'Custom',
    },
    {
      key: 'active',
      header: 'Visibility',
      render: (r) => <Badge variant={r.active ? 'available' : 'coming-soon'}>{r.active ? 'Published' : 'Hidden'}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => openEditModal(r)}>
            <Edit3 className="w-3.5 h-3.5" />
            Edit
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setArchiveTargetService(r)}>
            <Archive className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          </Button>
        </div>
      ),
    },
  ]

  const inquiryColumns: DataTableColumn<ServiceInquiryItem>[] = [
    {
      key: 'inquiryNumber',
      header: 'Ref #',
      sortable: true,
      sortValue: (r) => r.inquiryNumber,
      render: (r) => <span className="font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">{r.inquiryNumber}</span>,
    },
    {
      key: 'clientName',
      header: 'Client',
      sortable: true,
      sortValue: (r) => r.clientName.toLowerCase(),
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{r.clientName}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{r.clientEmail}</p>
        </div>
      ),
    },
    {
      key: 'serviceTitle',
      header: 'Service',
      sortable: true,
      sortValue: (r) => r.serviceTitle.toLowerCase(),
      render: (r) => <span className="font-medium">{r.serviceTitle}</span>,
    },
    {
      key: 'assignee',
      header: 'Assigned To',
      render: (r) => r.assignedToName ? <span className="text-xs font-medium">{r.assignedToName}</span> : <span className="text-xs text-slate-400">Unassigned</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => <Badge variant={INQUIRY_STATUS_VARIANT[r.status]}>{r.status.replace('_', ' ')}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedInquiry(r)
              setNextStatus(r.status)
              setNextAssigneeId(r.assignedToId ?? '')
            }}
          >
            <Eye className="w-3.5 h-3.5" />
            Manage
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setArchiveTargetInquiry(r)}>
            <Archive className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>IT Services &amp; Inquiries | Mavrista Portal</title>
      </Helmet>

      <DashboardShell
        title="IT Services & Client Inquiries"
        subtitle="Manage service catalog details, employee assignments, and the 7-stage inquiry workflow"
        actions={
          tab === 'services' ? (
            <Button type="button" size="sm" onClick={openCreateModal}>
              <Plus className="w-4 h-4" />
              New Service
            </Button>
          ) : undefined
        }
      >
        <div className="flex items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setTab('services')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'services'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Services Catalog ({services.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('inquiries')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'inquiries'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Client Inquiries ({inquiries.length})
          </button>
        </div>

        {tab === 'services' ? (
          servicesError ? (
            <ErrorState message={servicesError} onRetry={loadServices} />
          ) : (
            <DataTable
              data={filteredServices}
              columns={serviceColumns}
              keyExtractor={(r) => r.id}
              loading={servicesLoading}
              searchPlaceholder="Search IT services by title or summary..."
              searchFilter={(r, q) =>
                r.title.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q)
              }
              filterLabel="Filter by category"
              filterOptions={categoryOptions}
              filterValue={categoryFilter}
              onFilterChange={setCategoryFilter}
              emptyTitle="No IT services found"
              emptyDescription="Create your first service offering to publish it on the corporate website."
            />
          )
        ) : inquiriesError ? (
          <ErrorState message={inquiriesError} onRetry={loadInquiries} />
        ) : (
          <DataTable
            data={filteredInquiries}
            columns={inquiryColumns}
            keyExtractor={(r) => r.id}
            loading={inquiriesLoading}
            searchPlaceholder="Search inquiries by ref #, client, email, or company..."
            searchFilter={(r, q) =>
              r.inquiryNumber.toLowerCase().includes(q) ||
              r.clientName.toLowerCase().includes(q) ||
              r.clientEmail.toLowerCase().includes(q) ||
              (r.companyName ?? '').toLowerCase().includes(q)
            }
            filterLabel="Filter by status"
            filterOptions={[{ label: 'All Statuses', value: '' }, ...INQUIRY_STATUS_OPTIONS]}
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            emptyTitle="No client inquiries yet"
            emptyDescription="Incoming consultation requests will appear here with unique reference numbers."
          />
        )}
      </DashboardShell>

      {/* Create / Edit Service Modal */}
      <Modal
        open={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title={editingService ? 'Edit IT Service' : 'Create IT Service'}
        maxWidthClassName="max-w-2xl"
      >
        <form onSubmit={handleSaveService} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="svc-title"
              label="Service Title *"
              value={serviceForm.title}
              onChange={(e) => setServiceForm((p) => ({ ...p, title: e.target.value }))}
              error={serviceErrors.title}
              required
            />
            <Select
              id="svc-category"
              label="Category *"
              value={serviceForm.category}
              onChange={(e) => setServiceForm((p) => ({ ...p, category: e.target.value }))}
              options={SERVICE_CATEGORIES.map((c) => ({ label: c, value: c }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              id="svc-slug"
              label="Slug (auto if blank)"
              value={serviceForm.slug ?? ''}
              onChange={(e) => setServiceForm((p) => ({ ...p, slug: e.target.value }))}
            />
            <Input
              id="svc-icon"
              label="Icon (e.g. Globe, Code2)"
              value={serviceForm.iconName ?? ''}
              onChange={(e) => setServiceForm((p) => ({ ...p, iconName: e.target.value }))}
            />
            <Input
              id="svc-price"
              type="number"
              min="0"
              label="Starting Price (INR)"
              value={serviceForm.startingPriceInr ?? ''}
              onChange={(e) =>
                setServiceForm((p) => ({
                  ...p,
                  startingPriceInr: e.target.value === '' ? undefined : Number(e.target.value),
                }))
              }
            />
          </div>
          <Input
            id="svc-summary"
            label="Short Summary *"
            value={serviceForm.summary}
            onChange={(e) => setServiceForm((p) => ({ ...p, summary: e.target.value }))}
            error={serviceErrors.summary}
            required
          />
          <Textarea
            id="svc-desc"
            label="Introduction / Full Description *"
            rows={2}
            value={serviceForm.description}
            onChange={(e) => setServiceForm((p) => ({ ...p, description: e.target.value }))}
            error={serviceErrors.description}
            required
          />
          <Textarea
            id="svc-problem"
            label="Problem Statement"
            rows={2}
            value={serviceForm.problemStatement ?? ''}
            onChange={(e) => setServiceForm((p) => ({ ...p, problemStatement: e.target.value }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Textarea
              id="svc-benefits"
              label="Service Benefits (one per line)"
              rows={3}
              value={serviceForm.benefits ?? ''}
              onChange={(e) => setServiceForm((p) => ({ ...p, benefits: e.target.value }))}
            />
            <Textarea
              id="svc-features"
              label="Key Features (one per line)"
              rows={3}
              value={serviceForm.features ?? ''}
              onChange={(e) => setServiceForm((p) => ({ ...p, features: e.target.value }))}
            />
          </div>
          <Textarea
            id="svc-process"
            label="Development Process (one per line: Step Title|Description)"
            rows={3}
            value={serviceForm.processSteps ?? ''}
            onChange={(e) => setServiceForm((p) => ({ ...p, processSteps: e.target.value }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="svc-tech"
              label="Technologies (comma-separated)"
              value={serviceForm.technologies ?? ''}
              onChange={(e) => setServiceForm((p) => ({ ...p, technologies: e.target.value }))}
            />
            <Input
              id="svc-deliv"
              label="Deliverables (comma-separated)"
              value={serviceForm.deliverables ?? ''}
              onChange={(e) => setServiceForm((p) => ({ ...p, deliverables: e.target.value }))}
            />
          </div>
          <Textarea
            id="svc-faqs"
            label="FAQs (one per line: Question|Answer)"
            rows={2}
            value={serviceForm.faqs ?? ''}
            onChange={(e) => setServiceForm((p) => ({ ...p, faqs: e.target.value }))}
          />
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={serviceForm.active}
              onChange={(e) => setServiceForm((p) => ({ ...p, active: e.target.checked }))}
              className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            Published on public IT Services pages
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setServiceModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={savingService}>
              {savingService ? 'Saving...' : editingService ? 'Save Changes' : 'Create Service'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Inquiry Details, Employee Assignment & Status Modal */}
      <Modal
        open={Boolean(selectedInquiry)}
        onClose={() => setSelectedInquiry(null)}
        title={`Inquiry ${selectedInquiry?.inquiryNumber ?? ''}`}
      >
        {selectedInquiry && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 dark:bg-navy-950 p-4 space-y-2 text-sm">
              <p>
                <span className="font-semibold">Client:</span> {selectedInquiry.clientName} ({selectedInquiry.clientEmail})
              </p>
              {selectedInquiry.clientPhone && (
                <p>
                  <span className="font-semibold">Phone:</span> {selectedInquiry.clientPhone}
                </p>
              )}
              {selectedInquiry.companyName && (
                <p>
                  <span className="font-semibold">Company:</span> {selectedInquiry.companyName}
                </p>
              )}
              <p>
                <span className="font-semibold">Service:</span> {selectedInquiry.serviceTitle}
              </p>
              <p>
                <span className="font-semibold">Acknowledgment Email:</span>{' '}
                <span className="font-mono text-xs">{selectedInquiry.acknowledgmentStatus ?? 'PENDING'}</span>
              </p>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <p className="font-semibold mb-1">Requirements:</p>
                <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  {selectedInquiry.requirements}
                </p>
              </div>
            </div>

            <Select
              id="inq-assignee"
              label="Assign Employee"
              value={nextAssigneeId}
              onChange={(e) => setNextAssigneeId(e.target.value)}
              options={[
                { label: 'Unassigned', value: '' },
                ...assignees.map((a) => ({ label: `${a.fullName} (${a.roles})`, value: a.id })),
              ]}
            />

            <Select
              id="inq-status"
              label="Inquiry Status"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as InquiryStatus)}
              options={INQUIRY_STATUS_OPTIONS}
            />

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedInquiry(null)}>
                Close
              </Button>
              <Button type="button" size="sm" onClick={handleSaveInquiryWorkflow} disabled={updatingInquiry}>
                {updatingInquiry ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Archive Confirm Dialogs */}
      <ConfirmDialog
        open={Boolean(archiveTargetService)}
        onClose={() => setArchiveTargetService(null)}
        onConfirm={handleConfirmArchiveService}
        title="Archive IT Service"
        description={`Archive "${archiveTargetService?.title}"? It will be hidden from public pages while keeping inquiry records intact.`}
        confirmLabel="Archive Service"
        danger
        loading={archivingService}
      />

      <ConfirmDialog
        open={Boolean(archiveTargetInquiry)}
        onClose={() => setArchiveTargetInquiry(null)}
        onConfirm={handleConfirmArchiveInquiry}
        title="Archive Client Inquiry"
        description={`Archive inquiry ${archiveTargetInquiry?.inquiryNumber} from ${archiveTargetInquiry?.clientName}?`}
        confirmLabel="Archive Inquiry"
        danger
        loading={archivingInquiry}
      />
    </>
  )
}
