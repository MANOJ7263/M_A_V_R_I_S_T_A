import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Archive, BookOpen, Calendar, Edit3, Plus, Power, Save, Trash2 } from 'lucide-react'
import {
  PROGRAM_CATEGORIES,
  programsApi,
  type BatchStatus,
  type InternshipBatchItem,
  type TrainingModuleItem,
  type TrainingProgramItem,
  type TrainingProgramPayload,
} from '@/services/programsApi'
import { internshipInfoApi, type InternshipProgramConfig } from '@/services/internshipInfoApi'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { Input, Select, Textarea } from '@/components/ui/FormFields'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { ErrorState, LoadingState } from '@/components/ui/States'

const EMPTY_PROGRAM_FORM: TrainingProgramPayload = {
  title: '',
  slug: '',
  category: 'Java Development',
  shortDescription: '',
  description: '',
  skillLevel: 'Beginner to Intermediate',
  deliveryMethod: 'Online / Self-Paced + Mentor Reviews',
  eligibility: 'UG / PG Students & Fresh Graduates',
  requirements: '',
  learningObjectives: '',
  syllabusTopics: '',
  skills: '',
  projectsSummary: '',
  faqs: '',
  durationOptions: '1 Month,2 Months,3 Months',
  feeInr: 0,
  enrollmentOpen: true,
  active: true,
}

export default function AdminProgramsPage() {
  const { showToast } = useToast()
  const [tab, setTab] = useState<'programs' | 'settings'>('programs')
  const [programs, setPrograms] = useState<TrainingProgramItem[]>([])
  const [configForm, setConfigForm] = useState<InternshipProgramConfig | null>(null)
  const [savingConfig, setSavingConfig] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState('')

  // Program modal
  const [progModal, setProgModal] = useState(false)
  const [editingProg, setEditingProg] = useState<TrainingProgramItem | null>(null)
  const [progForm, setProgForm] = useState<TrainingProgramPayload>(EMPTY_PROGRAM_FORM)
  const [savingProg, setSavingProg] = useState(false)
  const [archiveTarget, setArchiveTarget] = useState<TrainingProgramItem | null>(null)

  // Modules modal
  const [modulesProgram, setModulesProgram] = useState<TrainingProgramItem | null>(null)
  const [modules, setModules] = useState<TrainingModuleItem[]>([])
  const [modulesLoading, setModulesLoading] = useState(false)
  const [editingModule, setEditingModule] = useState<TrainingModuleItem | null>(null)
  const [moduleForm, setModuleForm] = useState({ moduleOrder: 1, title: '', durationLabel: '', topics: '' })

  // Batches modal
  const [batchesProgram, setBatchesProgram] = useState<TrainingProgramItem | null>(null)
  const [batches, setBatches] = useState<InternshipBatchItem[]>([])
  const [batchesLoading, setBatchesLoading] = useState(false)
  const [editingBatch, setEditingBatch] = useState<InternshipBatchItem | null>(null)
  const [batchForm, setBatchForm] = useState<{
    batchCode: string
    name: string
    startDate: string
    endDate: string
    maxSeats: number
    status: BatchStatus
  }>({
    batchCode: '',
    name: '',
    startDate: '',
    endDate: '',
    maxSeats: 50,
    status: 'OPEN',
  })

  const loadPrograms = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [res, cfg] = await Promise.all([
        programsApi.listAdminPrograms({ size: 100 }),
        internshipInfoApi.getAdminConfig(),
      ])
      setPrograms(res.content)
      setConfigForm(cfg)
    } catch (err: any) {
      setError(err.message || 'Failed to load training programs.')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!configForm) return
    setSavingConfig(true)
    try {
      const updated = await internshipInfoApi.updateAdminConfig(configForm)
      setConfigForm(updated)
      showToast('Internship program settings updated', { variant: 'success' })
    } catch (err: any) {
      showToast('Failed to update settings', { description: err.message, variant: 'error' })
    } finally {
      setSavingConfig(false)
    }
  }

  useEffect(() => {
    loadPrograms()
  }, [loadPrograms])

  const openCreateProgram = () => {
    setEditingProg(null)
    setProgForm(EMPTY_PROGRAM_FORM)
    setProgModal(true)
  }

  const openEditProgram = (p: TrainingProgramItem) => {
    setEditingProg(p)
    setProgForm({
      title: p.title,
      slug: p.slug,
      category: p.category,
      shortDescription: p.shortDescription,
      description: p.description,
      skillLevel: p.skillLevel,
      deliveryMethod: p.deliveryMethod,
      eligibility: p.eligibility,
      requirements: p.requirements ?? '',
      learningObjectives: p.learningObjectives ?? '',
      syllabusTopics: p.syllabusTopics ?? '',
      skills: p.skills ?? '',
      projectsSummary: p.projectsSummary ?? '',
      faqs: p.faqs ?? '',
      durationOptions: p.durationOptions,
      feeInr: Number(p.feeInr ?? 0),
      enrollmentOpen: p.enrollmentOpen,
      active: p.active,
    })
    setProgModal(true)
  }

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProg(true)
    try {
      if (editingProg) {
        await programsApi.updateProgram(editingProg.id, progForm)
        showToast('Training program updated', { variant: 'success' })
      } else {
        await programsApi.createProgram(progForm)
        showToast('Training program created', { variant: 'success' })
      }
      setProgModal(false)
      await loadPrograms()
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSavingProg(false)
    }
  }

  const handleToggleEnrollment = async (p: TrainingProgramItem) => {
    try {
      await programsApi.toggleEnrollment(p.id, !p.enrollmentOpen)
      showToast(`Enrollment ${!p.enrollmentOpen ? 'opened' : 'closed'} for ${p.title}`, { variant: 'success' })
      await loadPrograms()
    } catch (err: any) {
      showToast('Toggle failed', { description: err.message, variant: 'error' })
    }
  }

  const handleConfirmArchive = async () => {
    if (!archiveTarget) return
    setSavingProg(true)
    try {
      await programsApi.archiveProgram(archiveTarget.id)
      showToast('Program archived', { variant: 'success' })
      setArchiveTarget(null)
      await loadPrograms()
    } catch (err: any) {
      showToast('Archive failed', { description: err.message, variant: 'error' })
    } finally {
      setSavingProg(false)
    }
  }

  // Modules handlers
  const openModulesModal = async (p: TrainingProgramItem) => {
    setModulesProgram(p)
    setEditingModule(null)
    setModuleForm({ moduleOrder: 1, title: '', durationLabel: 'Week 1', topics: '' })
    setModulesLoading(true)
    try {
      const list = await programsApi.listModules(p.id)
      setModules(list)
      setModuleForm({ moduleOrder: list.length + 1, title: '', durationLabel: `Week ${list.length + 1}`, topics: '' })
    } catch (err: any) {
      showToast('Failed to load modules', { description: err.message, variant: 'error' })
    } finally {
      setModulesLoading(false)
    }
  }

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!modulesProgram) return
    try {
      if (editingModule) {
        await programsApi.updateModule(editingModule.id, moduleForm)
        showToast('Module updated', { variant: 'success' })
      } else {
        await programsApi.createModule(modulesProgram.id, moduleForm)
        showToast('Module added', { variant: 'success' })
      }
      const list = await programsApi.listModules(modulesProgram.id)
      setModules(list)
      setEditingModule(null)
      setModuleForm({ moduleOrder: list.length + 1, title: '', durationLabel: `Week ${list.length + 1}`, topics: '' })
    } catch (err: any) {
      showToast('Module save failed', { description: err.message, variant: 'error' })
    }
  }

  const handleDeleteModule = async (moduleId: string) => {
    if (!modulesProgram) return
    try {
      await programsApi.archiveModule(moduleId)
      const list = await programsApi.listModules(modulesProgram.id)
      setModules(list)
      showToast('Module removed', { variant: 'success' })
    } catch (err: any) {
      showToast('Delete failed', { description: err.message, variant: 'error' })
    }
  }

  // Batches handlers
  const openBatchesModal = async (p: TrainingProgramItem) => {
    setBatchesProgram(p)
    setEditingBatch(null)
    setBatchForm({ batchCode: '', name: '', startDate: '', endDate: '', maxSeats: 50, status: 'OPEN' })
    setBatchesLoading(true)
    try {
      const list = await programsApi.listBatches(p.id)
      setBatches(list)
    } catch (err: any) {
      showToast('Failed to load batches', { description: err.message, variant: 'error' })
    } finally {
      setBatchesLoading(false)
    }
  }

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!batchesProgram) return
    try {
      if (editingBatch) {
        await programsApi.updateBatch(editingBatch.id, batchForm)
        showToast('Batch updated', { variant: 'success' })
      } else {
        await programsApi.createBatch(batchesProgram.id, batchForm)
        showToast('Batch created', { variant: 'success' })
      }
      const list = await programsApi.listBatches(batchesProgram.id)
      setBatches(list)
      setEditingBatch(null)
      setBatchForm({ batchCode: '', name: '', startDate: '', endDate: '', maxSeats: 50, status: 'OPEN' })
      await loadPrograms()
    } catch (err: any) {
      showToast('Batch save failed', { description: err.message, variant: 'error' })
    }
  }

  const handleDeleteBatch = async (batchId: string) => {
    if (!batchesProgram) return
    try {
      await programsApi.archiveBatch(batchId)
      const list = await programsApi.listBatches(batchesProgram.id)
      setBatches(list)
      await loadPrograms()
      showToast('Batch removed', { variant: 'success' })
    } catch (err: any) {
      showToast('Delete failed', { description: err.message, variant: 'error' })
    }
  }

  const filtered = useMemo(() => {
    if (!categoryFilter) return programs
    return programs.filter((p) => p.category === categoryFilter)
  }, [programs, categoryFilter])

  const columns: DataTableColumn<TrainingProgramItem>[] = [
    {
      key: 'title',
      header: 'Program',
      sortable: true,
      sortValue: (r) => r.title.toLowerCase(),
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{r.title}</p>
          <p className="text-xs text-slate-500 font-mono">/programs/{r.slug}</p>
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
      key: 'fee',
      header: 'Fee',
      render: (r) => (Number(r.feeInr) === 0 ? 'Free' : `₹${Number(r.feeInr).toLocaleString('en-IN')}`),
    },
    {
      key: 'batches',
      header: 'Batches / Seats',
      render: (r) => <span className="text-xs">{r.availableBatchCount} open · {r.totalAvailableSeats} seats</span>,
    },
    {
      key: 'enrollment',
      header: 'Enrollment',
      render: (r) => (
        <Badge variant={r.enrollmentOpen ? 'available' : 'coming-soon'}>
          {r.enrollmentOpen ? 'Open' : 'Closed'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openEditProgram(r)}>
            <Edit3 className="w-3.5 h-3.5" /> Edit
          </Button>
          <Button size="sm" variant="outline" onClick={() => openModulesModal(r)}>
            <BookOpen className="w-3.5 h-3.5" /> Modules
          </Button>
          <Button size="sm" variant="outline" onClick={() => openBatchesModal(r)}>
            <Calendar className="w-3.5 h-3.5" /> Batches
          </Button>
          <Button
            size="sm"
            variant="ghost"
            title={r.enrollmentOpen ? 'Close enrollment' : 'Open enrollment'}
            onClick={() => handleToggleEnrollment(r)}
          >
            <Power className={`w-3.5 h-3.5 ${r.enrollmentOpen ? 'text-emerald-600' : 'text-slate-400'}`} />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(r)}>
            <Archive className="w-3.5 h-3.5 text-rose-500" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Training Program Management | Mavrista Portal</title>
      </Helmet>

      <DashboardShell
        title="Training Programs & Batches"
        subtitle="Manage programs, syllabus modules, fees, eligibility, seat capacity, and internship page settings"
        actions={
          tab === 'programs' ? (
            <Button size="sm" onClick={openCreateProgram}>
              <Plus className="w-4 h-4" />
              New Program
            </Button>
          ) : undefined
        }
      >
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => setTab('programs')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === 'programs'
                ? 'bg-teal-600 text-white'
                : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Programs, Modules &amp; Batches ({programs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === 'settings'
                ? 'bg-teal-600 text-white'
                : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Internship Page &amp; Availability
          </button>
        </div>

        {tab === 'settings' ? (
          loading ? (
            <LoadingState label="Loading internship page settings..." />
          ) : !configForm ? (
            <ErrorState message={error || 'Unable to load settings'} onRetry={loadPrograms} />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Internship Program Page Configuration (`/internships`)</CardTitle>
                <CardDescription>
                  Control hero descriptions, duration, work mode, eligibility, fees policy, application availability, and FAQs.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveConfig} className="space-y-4">
                  <Input
                    label="Internship Hero Title *"
                    value={configForm.heroTitle}
                    onChange={(e) => setConfigForm({ ...configForm, heroTitle: e.target.value })}
                    required
                  />
                  <Textarea
                    label="Internship Description *"
                    rows={2}
                    value={configForm.heroDescription}
                    onChange={(e) => setConfigForm({ ...configForm, heroDescription: e.target.value })}
                    required
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="Duration Summary *"
                      value={configForm.durationSummary}
                      onChange={(e) => setConfigForm({ ...configForm, durationSummary: e.target.value })}
                      required
                    />
                    <Input
                      label="Work Mode *"
                      value={configForm.workMode}
                      onChange={(e) => setConfigForm({ ...configForm, workMode: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="Eligibility *"
                      value={configForm.eligibility}
                      onChange={(e) => setConfigForm({ ...configForm, eligibility: e.target.value })}
                      required
                    />
                    <Input
                      label="Requirements *"
                      value={configForm.requirements}
                      onChange={(e) => setConfigForm({ ...configForm, requirements: e.target.value })}
                      required
                    />
                  </div>
                  <Textarea
                    label="Fees Policy Note *"
                    rows={2}
                    value={configForm.feesNote}
                    onChange={(e) => setConfigForm({ ...configForm, feesNote: e.target.value })}
                    required
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Textarea
                      label="Program Expectations *"
                      rows={2}
                      value={configForm.expectations}
                      onChange={(e) => setConfigForm({ ...configForm, expectations: e.target.value })}
                      required
                    />
                    <Textarea
                      label="Completion Criteria *"
                      rows={2}
                      value={configForm.completionCriteria}
                      onChange={(e) => setConfigForm({ ...configForm, completionCriteria: e.target.value })}
                      required
                    />
                  </div>
                  <Textarea
                    label="What Students Receive (one item per line) *"
                    rows={4}
                    value={configForm.whatStudentsReceive}
                    onChange={(e) => setConfigForm({ ...configForm, whatStudentsReceive: e.target.value })}
                    required
                  />
                  <Textarea
                    label="Internship FAQs (one per line: Question|Answer)"
                    rows={4}
                    value={configForm.faqs ?? ''}
                    onChange={(e) => setConfigForm({ ...configForm, faqs: e.target.value })}
                  />
                  <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={configForm.applicationsOpen}
                      onChange={(e) => setConfigForm({ ...configForm, applicationsOpen: e.target.checked })}
                    />
                    Applications Open (enables Apply Now CTAs on `/internships`)
                  </label>
                  <div className="pt-2">
                    <Button type="submit" disabled={savingConfig}>
                      <Save className="w-4 h-4" />
                      {savingConfig ? 'Saving...' : 'Save Internship Settings'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )
        ) : error ? (
          <ErrorState message={error} onRetry={loadPrograms} />
        ) : (
          <DataTable
            data={filtered}
            columns={columns}
            keyExtractor={(r) => r.id}
            loading={loading}
            searchPlaceholder="Search programs by title or skills..."
            searchFilter={(r, q) => r.title.toLowerCase().includes(q) || (r.skills ?? '').toLowerCase().includes(q)}
            filterLabel="Filter by category"
            filterOptions={[
              { label: 'All Categories', value: '' },
              ...PROGRAM_CATEGORIES.map((c) => ({ label: c, value: c })),
            ]}
            filterValue={categoryFilter}
            onFilterChange={setCategoryFilter}
            emptyTitle="No training programs configured"
            emptyDescription="Create a training program to publish modules and batches."
          />
        )}
      </DashboardShell>

      {/* Program Create / Edit Modal */}
      <Modal
        open={progModal}
        onClose={() => setProgModal(false)}
        title={editingProg ? 'Edit Training Program' : 'Create Training Program'}
        maxWidthClassName="max-w-2xl"
      >
        <form onSubmit={handleSaveProgram} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Program Name *" value={progForm.title} onChange={(e) => setProgForm((p) => ({ ...p, title: e.target.value }))} required />
            <Select
              label="Category *"
              value={progForm.category}
              onChange={(e) => setProgForm((p) => ({ ...p, category: e.target.value }))}
              options={PROGRAM_CATEGORIES.map((c) => ({ label: c, value: c }))}
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Input label="Slug (auto if blank)" value={progForm.slug ?? ''} onChange={(e) => setProgForm((p) => ({ ...p, slug: e.target.value }))} />
            <Input label="Fee (INR)" type="number" min="0" value={progForm.feeInr} onChange={(e) => setProgForm((p) => ({ ...p, feeInr: Number(e.target.value) }))} />
            <Input label="Duration Options" value={progForm.durationOptions} onChange={(e) => setProgForm((p) => ({ ...p, durationOptions: e.target.value }))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Skill Level" value={progForm.skillLevel} onChange={(e) => setProgForm((p) => ({ ...p, skillLevel: e.target.value }))} />
            <Input label="Delivery Method" value={progForm.deliveryMethod} onChange={(e) => setProgForm((p) => ({ ...p, deliveryMethod: e.target.value }))} />
          </div>
          <Input label="Eligibility" value={progForm.eligibility} onChange={(e) => setProgForm((p) => ({ ...p, eligibility: e.target.value }))} />
          <Input label="Short Description" value={progForm.shortDescription ?? ''} onChange={(e) => setProgForm((p) => ({ ...p, shortDescription: e.target.value }))} />
          <Textarea label="Program Introduction *" rows={3} value={progForm.description} onChange={(e) => setProgForm((p) => ({ ...p, description: e.target.value }))} required />
          <Textarea label="Learning Objectives (one per line)" rows={3} value={progForm.learningObjectives ?? ''} onChange={(e) => setProgForm((p) => ({ ...p, learningObjectives: e.target.value }))} />
          <Textarea label="Detailed Syllabus Topics (one per line)" rows={3} value={progForm.syllabusTopics ?? ''} onChange={(e) => setProgForm((p) => ({ ...p, syllabusTopics: e.target.value }))} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Technologies (comma-separated)" value={progForm.skills ?? ''} onChange={(e) => setProgForm((p) => ({ ...p, skills: e.target.value }))} />
            <Input label="Requirements" value={progForm.requirements ?? ''} onChange={(e) => setProgForm((p) => ({ ...p, requirements: e.target.value }))} />
          </div>
          <Textarea label="Projects (one per line: Title|Description)" rows={2} value={progForm.projectsSummary ?? ''} onChange={(e) => setProgForm((p) => ({ ...p, projectsSummary: e.target.value }))} />
          <Textarea label="FAQs (one per line: Question|Answer)" rows={2} value={progForm.faqs ?? ''} onChange={(e) => setProgForm((p) => ({ ...p, faqs: e.target.value }))} />

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={progForm.enrollmentOpen} onChange={(e) => setProgForm((p) => ({ ...p, enrollmentOpen: e.target.checked }))} />
              Enrollment Open
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={progForm.active} onChange={(e) => setProgForm((p) => ({ ...p, active: e.target.checked }))} />
              Published on Public Catalog
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setProgModal(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={savingProg}>{savingProg ? 'Saving...' : 'Save Program'}</Button>
          </div>
        </form>
      </Modal>

      {/* Modules Modal */}
      <Modal
        open={Boolean(modulesProgram)}
        onClose={() => setModulesProgram(null)}
        title={`Learning Modules — ${modulesProgram?.title ?? ''}`}
        maxWidthClassName="max-w-2xl"
      >
        <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-1">
          {modulesLoading ? (
            <LoadingState label="Loading modules..." />
          ) : (
            <div className="space-y-2.5">
              {modules.map((m) => (
                <div key={m.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-sm">
                  <div>
                    <p className="font-semibold">
                      #{m.moduleOrder} {m.title} {m.durationLabel ? `(${m.durationLabel})` : ''}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{m.topics}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingModule(m)
                        setModuleForm({
                          moduleOrder: m.moduleOrder,
                          title: m.title,
                          durationLabel: m.durationLabel ?? '',
                          topics: m.topics,
                        })
                      }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteModule(m.id)}>
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSaveModule} className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
            <p className="text-sm font-bold">{editingModule ? 'Edit Module' : 'Add Learning Module'}</p>
            <div className="grid sm:grid-cols-3 gap-3">
              <Input label="Order *" type="number" min="1" value={moduleForm.moduleOrder} onChange={(e) => setModuleForm((p) => ({ ...p, moduleOrder: Number(e.target.value) }))} required />
              <Input label="Module Title *" value={moduleForm.title} onChange={(e) => setModuleForm((p) => ({ ...p, title: e.target.value }))} required />
              <Input label="Duration Label" value={moduleForm.durationLabel} onChange={(e) => setModuleForm((p) => ({ ...p, durationLabel: e.target.value }))} placeholder="Week 1" />
            </div>
            <Textarea label="Syllabus Topics *" rows={2} value={moduleForm.topics} onChange={(e) => setModuleForm((p) => ({ ...p, topics: e.target.value }))} required />
            <div className="flex justify-end gap-2">
              {editingModule && (
                <Button type="button" variant="outline" size="sm" onClick={() => setEditingModule(null)}>
                  Cancel Edit
                </Button>
              )}
              <Button type="submit" size="sm">{editingModule ? 'Update Module' : 'Add Module'}</Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Batches Modal */}
      <Modal
        open={Boolean(batchesProgram)}
        onClose={() => setBatchesProgram(null)}
        title={`Batches & Seats — ${batchesProgram?.title ?? ''}`}
        maxWidthClassName="max-w-2xl"
      >
        <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-1">
          {batchesLoading ? (
            <LoadingState label="Loading batches..." />
          ) : (
            <div className="space-y-2.5">
              {batches.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-sm">
                  <div>
                    <p className="font-semibold">{b.name} ({b.batchCode})</p>
                    <p className="text-xs text-slate-500">
                      {b.startDate} to {b.endDate} · {b.enrolledSeats}/{b.maxSeats} enrolled ({b.availableSeats} available)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={b.status === 'OPEN' ? 'available' : 'neutral'}>{b.status}</Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingBatch(b)
                        setBatchForm({
                          batchCode: b.batchCode,
                          name: b.name,
                          startDate: b.startDate,
                          endDate: b.endDate,
                          maxSeats: b.maxSeats,
                          status: b.status,
                        })
                      }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteBatch(b.id)}>
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSaveBatch} className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
            <p className="text-sm font-bold">{editingBatch ? 'Edit Batch' : 'Create New Batch'}</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <Input label="Batch Code *" value={batchForm.batchCode} onChange={(e) => setBatchForm((p) => ({ ...p, batchCode: e.target.value }))} placeholder="MV-JAVA-02" required />
              <Input label="Batch Name *" value={batchForm.name} onChange={(e) => setBatchForm((p) => ({ ...p, name: e.target.value }))} placeholder="Cohort 02" required />
            </div>
            <div className="grid sm:grid-cols-4 gap-3">
              <Input label="Start Date *" type="date" value={batchForm.startDate} onChange={(e) => setBatchForm((p) => ({ ...p, startDate: e.target.value }))} required />
              <Input label="End Date *" type="date" value={batchForm.endDate} onChange={(e) => setBatchForm((p) => ({ ...p, endDate: e.target.value }))} required />
              <Input label="Max Seats *" type="number" min="1" value={batchForm.maxSeats} onChange={(e) => setBatchForm((p) => ({ ...p, maxSeats: Number(e.target.value) }))} required />
              <Select
                label="Status"
                value={batchForm.status}
                onChange={(e) => setBatchForm((p) => ({ ...p, status: e.target.value as BatchStatus }))}
                options={[
                  { label: 'OPEN', value: 'OPEN' },
                  { label: 'UPCOMING', value: 'UPCOMING' },
                  { label: 'CLOSED', value: 'CLOSED' },
                  { label: 'IN_PROGRESS', value: 'IN_PROGRESS' },
                  { label: 'COMPLETED', value: 'COMPLETED' },
                ]}
              />
            </div>
            <div className="flex justify-end gap-2">
              {editingBatch && (
                <Button type="button" variant="outline" size="sm" onClick={() => setEditingBatch(null)}>
                  Cancel Edit
                </Button>
              )}
              <Button type="submit" size="sm">{editingBatch ? 'Update Batch' : 'Create Batch'}</Button>
            </div>
          </form>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleConfirmArchive}
        title="Archive Training Program"
        description={`Archive "${archiveTarget?.title}"? Enrollment will be closed and hidden from public listings.`}
        confirmLabel="Archive"
        danger
        loading={savingProg}
      />
    </>
  )
}
