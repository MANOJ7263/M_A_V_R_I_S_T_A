import React, { useCallback, useEffect, useState } from 'react'
import {
  Archive,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  Image as ImageIcon,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  resolvePublicMediaUrl,
  showcaseProjectsApi,
  type ProjectCategory,
  type ShowcaseProjectDetail,
} from '@/services/showcaseProjectsApi'
import { useToast } from '@/context/ToastContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { Input, Textarea } from '@/components/ui/FormFields'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/States'

const EMPTY_PROJECT_FORM = {
  title: '',
  slug: '',
  category: 'Web Development',
  description: '',
  techStack: '',
  overview: '',
  problemStatement: '',
  objectives: '',
  features: '',
  functionalModules: '',
  architectureOverview: '',
  learningOutcomes: '',
  documentation: '',
  difficultyLevel: 'INTERMEDIATE',
  status: 'COMPLETED',
  visibility: 'PUBLIC',
  featured: true,
  confidentialSource: false,
}

export function ProjectShowcaseManager({
  onCountChange,
}: {
  onCountChange?: (count: number) => void
}) {
  const { showToast } = useToast()
  const [projects, setProjects] = useState<ShowcaseProjectDetail[]>([])
  const [categories, setCategories] = useState<ProjectCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Project Form Modal
  const [projModal, setProjModal] = useState(false)
  const [editingProj, setEditingProj] = useState<ShowcaseProjectDetail | null>(null)
  const [projForm, setProjForm] = useState(EMPTY_PROJECT_FORM)

  // Media / Screenshots Modal
  const [mediaTarget, setMediaTarget] = useState<ShowcaseProjectDetail | null>(null)
  const [thumbFile, setThumbFile] = useState<File | null>(null)
  const [shotFiles, setShotFiles] = useState<File[]>([])

  // Categories Modal
  const [catModal, setCatModal] = useState(false)
  const [catForm, setCatForm] = useState({
    id: '',
    name: '',
    slug: '',
    description: '',
    displayOrder: 0,
    active: true,
  })

  // Archive / Permanent Delete Dialog
  const [deleteDialog, setDeleteDialog] = useState<{
    kind: 'archive' | 'permanent' | 'category'
    id: string
    label: string
  } | null>(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [projRes, catRes] = await Promise.all([
        showcaseProjectsApi.listAdminProjects(),
        showcaseProjectsApi.listAdminCategories(),
      ])
      setProjects(projRes.content)
      setCategories(catRes)
      onCountChange?.(projRes.content.length)
      if (mediaTarget) {
        const refreshed = projRes.content.find((p) => p.id === mediaTarget.id)
        if (refreshed) setMediaTarget(refreshed)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load showcase projects.')
    } finally {
      setLoading(false)
    }
  }, [mediaTarget?.id, onCountChange])

  useEffect(() => {
    loadAll()
  }, [])

  const openCreateModal = () => {
    setEditingProj(null)
    setProjForm({
      ...EMPTY_PROJECT_FORM,
      category: categories[0]?.name || 'Web Development',
    })
    setProjModal(true)
  }

  const openEditModal = (p: ShowcaseProjectDetail) => {
    setEditingProj(p)
    setProjForm({
      title: p.title,
      slug: p.slug ?? '',
      category: p.category,
      description: p.description,
      techStack: p.techStack ?? '',
      overview: p.overview ?? '',
      problemStatement: p.problemStatement ?? '',
      objectives: p.objectives ?? '',
      features: p.features ?? '',
      functionalModules: p.functionalModules ?? '',
      architectureOverview: p.architectureOverview ?? '',
      learningOutcomes: p.learningOutcomes ?? '',
      documentation: p.documentation ?? '',
      difficultyLevel: p.difficultyLevel ?? 'INTERMEDIATE',
      status: p.status ?? 'COMPLETED',
      visibility: p.visibility ?? 'PUBLIC',
      featured: p.featured,
      confidentialSource: Boolean(p.confidentialSource),
    })
    setProjModal(true)
  }

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingProj) {
        await showcaseProjectsApi.updateAdminProject(editingProj.id, projForm)
        showToast('Showcase project updated', { variant: 'success' })
      } else {
        await showcaseProjectsApi.createAdminProject(projForm)
        showToast('Showcase project added', { variant: 'success' })
      }
      setProjModal(false)
      await loadAll()
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleToggleFeatured = async (p: ShowcaseProjectDetail) => {
    setSaving(true)
    try {
      await showcaseProjectsApi.updateAdminProject(p.id, {
        ...p,
        featured: !p.featured,
      })
      showToast(!p.featured ? 'Marked as Featured' : 'Removed from Homepage Featured', { variant: 'success' })
      await loadAll()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleToggleVisibility = async (p: ShowcaseProjectDetail) => {
    const nextVis = p.visibility === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC'
    setSaving(true)
    try {
      await showcaseProjectsApi.updateAdminProject(p.id, {
        ...p,
        visibility: nextVis,
      })
      showToast(`Visibility set to ${nextVis}`, { variant: 'success' })
      await loadAll()
    } catch (err: any) {
      showToast('Visibility update blocked', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleUploadThumbnail = async () => {
    if (!mediaTarget || !thumbFile) return
    setSaving(true)
    try {
      const updated = await showcaseProjectsApi.uploadThumbnail(mediaTarget.id, thumbFile)
      setMediaTarget(updated)
      setThumbFile(null)
      showToast('Thumbnail uploaded', { variant: 'success' })
      await loadAll()
    } catch (err: any) {
      showToast('Thumbnail upload failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleUploadScreenshots = async () => {
    if (!mediaTarget || shotFiles.length === 0) return
    setSaving(true)
    try {
      const updated = await showcaseProjectsApi.uploadScreenshots(mediaTarget.id, shotFiles)
      setMediaTarget(updated)
      setShotFiles([])
      showToast('Screenshots uploaded', { variant: 'success' })
      await loadAll()
    } catch (err: any) {
      showToast('Screenshot upload failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveScreenshot = async (path: string) => {
    if (!mediaTarget) return
    setSaving(true)
    try {
      const updated = await showcaseProjectsApi.removeScreenshot(mediaTarget.id, path)
      setMediaTarget(updated)
      showToast('Screenshot removed', { variant: 'success' })
      await loadAll()
    } catch (err: any) {
      showToast('Remove failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name: catForm.name,
        slug: catForm.slug,
        description: catForm.description,
        displayOrder: catForm.displayOrder,
        active: catForm.active,
      }
      if (catForm.id) {
        await showcaseProjectsApi.updateAdminCategory(catForm.id, payload)
        showToast('Category updated', { variant: 'success' })
      } else {
        await showcaseProjectsApi.createAdminCategory(payload)
        showToast('Project category added', { variant: 'success' })
      }
      setCatForm({ id: '', name: '', slug: '', description: '', displayOrder: 0, active: true })
      await loadAll()
    } catch (err: any) {
      showToast('Category save failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteDialog) return
    setSaving(true)
    try {
      if (deleteDialog.kind === 'archive') {
        await showcaseProjectsApi.archiveAdminProject(deleteDialog.id)
        showToast('Project archived', { variant: 'success' })
      } else if (deleteDialog.kind === 'permanent') {
        await showcaseProjectsApi.deleteAdminProjectPermanently(deleteDialog.id)
        showToast('Project deleted permanently', { variant: 'success' })
      } else if (deleteDialog.kind === 'category') {
        await showcaseProjectsApi.archiveAdminCategory(deleteDialog.id)
        showToast('Category archived', { variant: 'success' })
      }
      setDeleteDialog(null)
      await loadAll()
    } catch (err: any) {
      showToast('Action failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const columns: DataTableColumn<ShowcaseProjectDetail>[] = [
    {
      key: 'title',
      header: 'Project',
      sortable: true,
      sortValue: (r) => r.title,
      render: (r) => {
        const thumb = resolvePublicMediaUrl(r.thumbnailUrl)
        return (
          <div className="flex items-center gap-3">
            {thumb ? (
              <img
                src={thumb}
                alt={r.title}
                className="w-12 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-12 h-9 rounded-lg bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 shrink-0">
                <ImageIcon className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 dark:text-white truncate">{r.title}</p>
              <p className="text-xs font-mono text-slate-500 truncate">/{r.slug}</p>
            </div>
          </div>
        )
      },
    },
    { key: 'category', header: 'Category', render: (r) => <Badge variant="neutral">{r.category}</Badge> },
    {
      key: 'meta',
      header: 'Level / Status',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="info">{r.difficultyLevel}</Badge>
          <Badge variant={r.status === 'COMPLETED' ? 'success' : 'warning'}>{r.status}</Badge>
        </div>
      ),
    },
    {
      key: 'visibility',
      header: 'Visibility & Featured',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleToggleVisibility(r)}
            title="Toggle PUBLIC / PRIVATE visibility"
            className="cursor-pointer"
          >
            <Badge variant={r.visibility === 'PUBLIC' && !r.confidentialSource ? 'available' : 'coming-soon'}>
              {r.visibility === 'PUBLIC' ? <Eye className="w-3 h-3 mr-1 inline" /> : <EyeOff className="w-3 h-3 mr-1 inline" />}
              {r.confidentialSource ? 'CONFIDENTIAL' : r.visibility}
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => handleToggleFeatured(r)}
            title="Toggle Homepage Featured"
            className="cursor-pointer"
          >
            <Badge variant={r.featured ? 'new' : 'neutral'}>
              <Star className="w-3 h-3 mr-1 inline" />
              {r.featured ? 'Featured' : 'Standard'}
            </Badge>
          </button>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openEditModal(r)}>
            <Edit3 className="w-3.5 h-3.5" /> Edit
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setMediaTarget(r)
              setThumbFile(null)
              setShotFiles([])
            }}
            title="Upload thumbnail and screenshots"
          >
            <ImageIcon className="w-3.5 h-3.5" /> Media ({r.screenshotUrls?.length ?? 0})
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleteDialog({ kind: 'archive', id: r.id, label: r.title })}
            title="Archive project"
          >
            <Archive className="w-3.5 h-3.5 text-amber-500" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleteDialog({ kind: 'permanent', id: r.id, label: r.title })}
            title="Delete project permanently"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
          </Button>
        </div>
      ),
    },
  ]

  if (error) {
    return <ErrorState message={error} onRetry={loadAll} />
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle>Public Project Portfolio &amp; Categories</CardTitle>
            <CardDescription>
              Manage showcase cards, `/projects/:slug` architecture details, screenshots, categories, and visibility controls. Confidential student/client sources remain hidden.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setCatModal(true)}>
              <FolderPlus className="w-4 h-4" /> Categories ({categories.length})
            </Button>
            <Button size="sm" onClick={openCreateModal}>
              <Plus className="w-4 h-4" /> Add Showcase Project
            </Button>
          </div>
        </CardHeader>
      </Card>

      <DataTable
        data={projects}
        columns={columns}
        keyExtractor={(r) => r.id}
        loading={loading}
        searchFilter={(r, q) =>
          r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          (r.techStack ?? '').toLowerCase().includes(q)
        }
        emptyTitle="No showcase projects"
        emptyDescription="Add projects to publish them in the /projects portfolio."
      />

      {/* Add / Edit Showcase Project Modal */}
      <Modal
        open={projModal}
        onClose={() => setProjModal(false)}
        title={editingProj ? `Edit: ${editingProj.title}` : 'Add Showcase Project'}
        maxWidthClassName="max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSaveProject} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Project Name *"
              value={projForm.title}
              onChange={(e) => setProjForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
            <Input
              label="URL Slug (auto-generated if blank)"
              value={projForm.slug}
              onChange={(e) => setProjForm((p) => ({ ...p, slug: e.target.value }))}
              placeholder="e.g. campus-management-suite"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Category *
              </label>
              <select
                value={projForm.category}
                onChange={(e) => setProjForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
                {!categories.some((c) => c.name === projForm.category) && projForm.category && (
                  <option value={projForm.category}>{projForm.category}</option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Difficulty Level
              </label>
              <select
                value={projForm.difficultyLevel}
                onChange={(e) => setProjForm((p) => ({ ...p, difficultyLevel: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Project Status
              </label>
              <select
                value={projForm.status}
                onChange={(e) => setProjForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
              >
                <option value="COMPLETED">Completed</option>
                <option value="ACTIVE">Active</option>
                <option value="IN_DEVELOPMENT">In Development</option>
              </select>
            </div>
          </div>

          <Textarea
            label="Card Description *"
            rows={2}
            value={projForm.description}
            onChange={(e) => setProjForm((p) => ({ ...p, description: e.target.value }))}
            required
          />
          <Input
            label="Technology Stack (comma-separated)"
            value={projForm.techStack}
            onChange={(e) => setProjForm((p) => ({ ...p, techStack: e.target.value }))}
            placeholder="React, TypeScript, Spring Boot, MySQL"
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Textarea
              label="Project Overview"
              rows={3}
              value={projForm.overview}
              onChange={(e) => setProjForm((p) => ({ ...p, overview: e.target.value }))}
            />
            <Textarea
              label="Problem Statement"
              rows={3}
              value={projForm.problemStatement}
              onChange={(e) => setProjForm((p) => ({ ...p, problemStatement: e.target.value }))}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Textarea
              label="Objectives (one per line)"
              rows={3}
              value={projForm.objectives}
              onChange={(e) => setProjForm((p) => ({ ...p, objectives: e.target.value }))}
            />
            <Textarea
              label="Key Features (one per line)"
              rows={3}
              value={projForm.features}
              onChange={(e) => setProjForm((p) => ({ ...p, features: e.target.value }))}
            />
          </div>

          <Textarea
            label="Functional Modules (one per line: Module Title|Description)"
            rows={3}
            value={projForm.functionalModules}
            onChange={(e) => setProjForm((p) => ({ ...p, functionalModules: e.target.value }))}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Textarea
              label="Architecture Overview"
              rows={3}
              value={projForm.architectureOverview}
              onChange={(e) => setProjForm((p) => ({ ...p, architectureOverview: e.target.value }))}
            />
            <Textarea
              label="Learning Outcomes (one per line)"
              rows={3}
              value={projForm.learningOutcomes}
              onChange={(e) => setProjForm((p) => ({ ...p, learningOutcomes: e.target.value }))}
            />
          </div>

          <Textarea
            label="Public Documentation & Setup Notes (never enter private client/student secrets)"
            rows={3}
            value={projForm.documentation}
            onChange={(e) => setProjForm((p) => ({ ...p, documentation: e.target.value }))}
          />

          <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Visibility
              </label>
              <select
                value={projForm.confidentialSource ? 'PRIVATE' : projForm.visibility}
                disabled={projForm.confidentialSource}
                onChange={(e) => setProjForm((p) => ({ ...p, visibility: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
              >
                <option value="PUBLIC">PUBLIC (Visible in Portfolio)</option>
                <option value="PRIVATE">PRIVATE (Hidden Draft)</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer pt-5">
              <input
                type="checkbox"
                checked={projForm.featured && !projForm.confidentialSource && projForm.visibility === 'PUBLIC'}
                disabled={projForm.confidentialSource || projForm.visibility !== 'PUBLIC'}
                onChange={(e) => setProjForm((p) => ({ ...p, featured: e.target.checked }))}
              />
              Mark Featured on Homepage
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer pt-5 text-amber-600 dark:text-amber-400">
              <input
                type="checkbox"
                checked={projForm.confidentialSource}
                onChange={(e) =>
                  setProjForm((p) => ({
                    ...p,
                    confidentialSource: e.target.checked,
                    visibility: e.target.checked ? 'PRIVATE' : p.visibility,
                    featured: e.target.checked ? false : p.featured,
                  }))
                }
              />
              Confidential Source (Keep Private)
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setProjModal(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving...' : 'Save Showcase Project'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Thumbnail & Screenshots Modal */}
      <Modal
        open={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        title={mediaTarget ? `Media & Screenshots: ${mediaTarget.title}` : 'Project Media'}
        maxWidthClassName="max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        {mediaTarget && (
          <div className="space-y-6">
            {/* Thumbnail */}
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Project Card Thumbnail</p>
              {mediaTarget.thumbnailUrl && (
                <img
                  src={resolvePublicMediaUrl(mediaTarget.thumbnailUrl) ?? ''}
                  alt="Current thumbnail"
                  className="w-full max-h-48 object-cover rounded-xl border border-slate-200 dark:border-slate-800"
                />
              )}
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-sm cursor-pointer">
                  <Upload className="w-4 h-4 text-teal-600" />
                  <span className="truncate">{thumbFile ? thumbFile.name : 'Choose thumbnail image (PNG/JPG/WEBP)...'}</span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => setThumbFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                <Button size="sm" disabled={!thumbFile || saving} onClick={handleUploadThumbnail}>
                  Upload Thumbnail
                </Button>
              </div>
            </div>

            {/* Screenshots */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Detail Screenshots ({mediaTarget.screenshotUrls?.length ?? 0})
              </p>

              {(mediaTarget.screenshotPaths?.length ?? 0) > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {mediaTarget.screenshotPaths!.map((path, idx) => {
                    const url = resolvePublicMediaUrl(mediaTarget.screenshotUrls?.[idx])
                    return (
                      <div key={path} className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        {url && <img src={url} alt={`Shot ${idx + 1}`} className="w-full h-28 object-cover" />}
                        <button
                          type="button"
                          onClick={() => handleRemoveScreenshot(path)}
                          disabled={saving}
                          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                          title="Remove screenshot"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-sm cursor-pointer">
                  <Upload className="w-4 h-4 text-teal-600" />
                  <span className="truncate">
                    {shotFiles.length > 0 ? `${shotFiles.length} file(s) selected` : 'Select one or more screenshots...'}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => setShotFiles(Array.from(e.target.files ?? []))}
                  />
                </label>
                <Button size="sm" disabled={shotFiles.length === 0 || saving} onClick={handleUploadScreenshots}>
                  Upload Screenshots
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Categories Manager Modal */}
      <Modal
        open={catModal}
        onClose={() => setCatModal(false)}
        title="Manage Project Categories"
        maxWidthClassName="max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="space-y-6">
          <form onSubmit={handleSaveCategory} className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {catForm.id ? 'Edit Category' : 'Add Project Category'}
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <Input
                label="Category Name *"
                value={catForm.name}
                onChange={(e) => setCatForm((c) => ({ ...c, name: e.target.value }))}
                placeholder="e.g. Cloud Native"
                required
              />
              <Input
                label="Display Order"
                type="number"
                value={catForm.displayOrder}
                onChange={(e) => setCatForm((c) => ({ ...c, displayOrder: Number(e.target.value) }))}
              />
            </div>
            <Input
              label="Description"
              value={catForm.description}
              onChange={(e) => setCatForm((c) => ({ ...c, description: e.target.value }))}
            />
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={catForm.active}
                  onChange={(e) => setCatForm((c) => ({ ...c, active: e.target.checked }))}
                />
                Active in public filters
              </label>
              <div className="flex gap-2">
                {catForm.id && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setCatForm({ id: '', name: '', slug: '', description: '', displayOrder: 0, active: true })}
                  >
                    Reset
                  </Button>
                )}
                <Button type="submit" size="sm" disabled={saving}>
                  {catForm.id ? 'Update Category' : 'Add Category'}
                </Button>
              </div>
            </div>
          </form>

          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">{cat.name}</p>
                  {cat.description && <p className="text-xs text-slate-500 truncate">{cat.description}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={cat.active ? 'available' : 'coming-soon'}>{cat.active ? 'Active' : 'Hidden'}</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setCatForm({
                        id: cat.id,
                        name: cat.name,
                        slug: cat.slug,
                        description: cat.description ?? '',
                        displayOrder: cat.displayOrder,
                        active: cat.active,
                      })
                    }
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteDialog({ kind: 'category', id: cat.id, label: cat.name })}
                  >
                    <Archive className="w-3.5 h-3.5 text-rose-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteDialog)}
        onClose={() => setDeleteDialog(null)}
        onConfirm={handleConfirmDelete}
        title={
          deleteDialog?.kind === 'permanent'
            ? 'Permanently Delete Project?'
            : deleteDialog?.kind === 'category'
              ? 'Archive Category?'
              : 'Archive Showcase Project?'
        }
        description={
          deleteDialog?.kind === 'permanent'
            ? `Permanently delete "${deleteDialog?.label}" and its uploaded media? Projects linked to internship tasks cannot be permanently deleted and should be archived instead.`
            : `Remove "${deleteDialog?.label}" from public display?`
        }
        confirmLabel={deleteDialog?.kind === 'permanent' ? 'Delete Permanently' : 'Archive'}
        danger
        loading={saving}
      />
    </div>
  )
}
