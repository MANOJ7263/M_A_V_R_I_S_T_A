import React, { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Archive, Edit3, Plus, Save, Upload } from 'lucide-react'
import {
  homepageCmsApi,
  type CmsTestimonial,
  type CompanyStat,
} from '@/services/homepageCmsApi'
import {
  aboutCmsApi,
  resolvePublicMediaUrl,
  type CompanyProfile,
  type TeamMember,
} from '@/services/aboutCmsApi'
import { showcaseProjectsApi } from '@/services/showcaseProjectsApi'
import { ProjectShowcaseManager } from '@/components/portal/ProjectShowcaseManager'
import { useToast } from '@/context/ToastContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { Input, Textarea } from '@/components/ui/FormFields'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { ErrorState, LoadingState } from '@/components/ui/States'

type CmsTab = 'stats' | 'testimonials' | 'projects' | 'company' | 'team'

export default function AdminCmsPage() {
  const { showToast } = useToast()
  const [tab, setTab] = useState<CmsTab>('stats')

  // Stats
  const [stats, setStats] = useState<CompanyStat[]>([])
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState<string | null>(null)
  const [statModal, setStatModal] = useState(false)
  const [editingStat, setEditingStat] = useState<CompanyStat | null>(null)
  const [statForm, setStatForm] = useState({ label: '', valueText: '', helperText: '', displayOrder: 0, published: false })

  // Testimonials
  const [testimonials, setTestimonials] = useState<CmsTestimonial[]>([])
  const [testLoading, setTestLoading] = useState(true)
  const [testError, setTestError] = useState<string | null>(null)
  const [testModal, setTestModal] = useState(false)
  const [editingTest, setEditingTest] = useState<CmsTestimonial | null>(null)
  const [testForm, setTestForm] = useState({
    authorName: '',
    authorRole: '',
    organization: '',
    quote: '',
    rating: 5,
    consentGiven: false,
    published: false,
  })

  // Projects count badge (managed inside ProjectShowcaseManager)
  const [projectsCount, setProjectsCount] = useState(0)

  // Company Profile (About Us)
  const [companyForm, setCompanyForm] = useState<CompanyProfile | null>(null)
  const [companyLoading, setCompanyLoading] = useState(true)
  const [companyError, setCompanyError] = useState<string | null>(null)

  // Team & Leadership
  const [team, setTeam] = useState<TeamMember[]>([])
  const [teamLoading, setTeamLoading] = useState(true)
  const [teamError, setTeamError] = useState<string | null>(null)
  const [teamModal, setTeamModal] = useState(false)
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)
  const [teamForm, setTeamForm] = useState({
    fullName: '',
    roleTitle: '',
    department: '',
    bio: '',
    leadership: false,
    linkedinUrl: '',
    displayOrder: 0,
    active: true,
  })
  const [teamImageFile, setTeamImageFile] = useState<File | null>(null)

  const [saving, setSaving] = useState(false)
  const [archiveTarget, setArchiveTarget] = useState<{
    kind: 'stat' | 'testimonial' | 'project' | 'team'
    id: string
    label: string
  } | null>(null)

  const loadAll = useCallback(async () => {
    setStatsLoading(true)
    setTestLoading(true)
    setCompanyLoading(true)
    setTeamLoading(true)
    try {
      const [s, t, p, cp, tm] = await Promise.all([
        homepageCmsApi.listAdminStats(),
        homepageCmsApi.listAdminTestimonials(),
        showcaseProjectsApi.listAdminProjects(),
        aboutCmsApi.getAdminCompanyProfile(),
        aboutCmsApi.listAdminTeam(),
      ])
      setStats(s.content)
      setTestimonials(t.content)
      setProjectsCount(p.content.length)
      setCompanyForm(cp)
      setTeam(tm.content)
      setStatsError(null)
      setTestError(null)
      setCompanyError(null)
      setTeamError(null)
    } catch (err: any) {
      const msg = err.message || 'Failed to load CMS records.'
      setStatsError(msg)
      setTestError(msg)
      setCompanyError(msg)
      setTeamError(msg)
    } finally {
      setStatsLoading(false)
      setTestLoading(false)
      setCompanyLoading(false)
      setTeamLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const handleSaveStat = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingStat) {
        await homepageCmsApi.updateStat(editingStat.id, statForm)
        showToast('Statistic updated', { variant: 'success' })
      } else {
        await homepageCmsApi.createStat(statForm)
        showToast('Statistic created', { variant: 'success' })
      }
      setStatModal(false)
      await loadAll()
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingTest) {
        await homepageCmsApi.updateTestimonial(editingTest.id, testForm)
        showToast('Testimonial updated', { variant: 'success' })
      } else {
        await homepageCmsApi.createTestimonial(testForm)
        showToast('Testimonial created', { variant: 'success' })
      }
      setTestModal(false)
      await loadAll()
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveCompanyProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyForm) return
    setSaving(true)
    try {
      const updated = await aboutCmsApi.updateAdminCompanyProfile(companyForm)
      setCompanyForm(updated)
      showToast('Company profile & mission/vision updated', { variant: 'success' })
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveTeamMember = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingMember) {
        await aboutCmsApi.updateTeamMember(editingMember.id, teamForm, teamImageFile)
        showToast('Team member updated', { variant: 'success' })
      } else {
        await aboutCmsApi.createTeamMember(teamForm, teamImageFile)
        showToast('Team member added', { variant: 'success' })
      }
      setTeamModal(false)
      setTeamImageFile(null)
      await loadAll()
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleArchive = async () => {
    if (!archiveTarget) return
    setSaving(true)
    try {
      if (archiveTarget.kind === 'stat') await homepageCmsApi.archiveStat(archiveTarget.id)
      if (archiveTarget.kind === 'testimonial') await homepageCmsApi.archiveTestimonial(archiveTarget.id)
      if (archiveTarget.kind === 'team') await aboutCmsApi.archiveTeamMember(archiveTarget.id)
      showToast('Removed successfully', { variant: 'success' })
      setArchiveTarget(null)
      await loadAll()
    } catch (err: any) {
      showToast('Operation failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const statColumns: DataTableColumn<CompanyStat>[] = [
    { key: 'value', header: 'Figure', render: (r) => <span className="font-bold text-teal-600 dark:text-teal-400">{r.valueText}</span> },
    { key: 'label', header: 'Label', sortable: true, sortValue: (r) => r.label, render: (r) => r.label },
    { key: 'order', header: 'Order', sortable: true, sortValue: (r) => r.displayOrder, render: (r) => r.displayOrder },
    { key: 'pub', header: 'Status', render: (r) => <Badge variant={r.published ? 'available' : 'coming-soon'}>{r.published ? 'Published' : 'Draft'}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingStat(r)
              setStatForm({
                label: r.label,
                valueText: r.valueText,
                helperText: r.helperText ?? '',
                displayOrder: r.displayOrder,
                published: r.published,
              })
              setStatModal(true)
            }}
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setArchiveTarget({ kind: 'stat', id: r.id, label: r.label })}>
            <Archive className="w-3.5 h-3.5 text-rose-500" />
          </Button>
        </div>
      ),
    },
  ]

  const testColumns: DataTableColumn<CmsTestimonial>[] = [
    {
      key: 'author',
      header: 'Author',
      sortable: true,
      sortValue: (r) => r.authorName,
      render: (r) => (
        <div>
          <p className="font-semibold">{r.authorName}</p>
          <p className="text-xs text-slate-500">{r.authorRole}{r.organization ? ` · ${r.organization}` : ''}</p>
        </div>
      ),
    },
    { key: 'consent', header: 'Consent', render: (r) => <Badge variant={r.consentGiven ? 'success' : 'warning'}>{r.consentGiven ? 'Verified' : 'Pending'}</Badge> },
    { key: 'pub', header: 'Published', render: (r) => <Badge variant={r.published ? 'available' : 'coming-soon'}>{r.published ? 'Published' : 'Draft'}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingTest(r)
              setTestForm({
                authorName: r.authorName,
                authorRole: r.authorRole,
                organization: r.organization ?? '',
                quote: r.quote,
                rating: r.rating,
                consentGiven: r.consentGiven,
                published: r.published,
              })
              setTestModal(true)
            }}
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setArchiveTarget({ kind: 'testimonial', id: r.id, label: r.authorName })}>
            <Archive className="w-3.5 h-3.5 text-rose-500" />
          </Button>
        </div>
      ),
    },
  ]

  const teamColumns: DataTableColumn<TeamMember>[] = [
    {
      key: 'name',
      header: 'Member',
      sortable: true,
      sortValue: (r) => r.fullName,
      render: (r) => {
        const imgUrl = resolvePublicMediaUrl(r.profileImageUrl)
        return (
          <div className="flex items-center gap-3">
            {imgUrl ? (
              <img src={imgUrl} alt={r.fullName} className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 flex items-center justify-center text-xs font-bold">
                {r.fullName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{r.fullName}</p>
              <p className="text-xs text-slate-500">{r.roleTitle}{r.department ? ` · ${r.department}` : ''}</p>
            </div>
          </div>
        )
      },
    },
    {
      key: 'tier',
      header: 'Group',
      render: (r) => <Badge variant={r.leadership ? 'info' : 'neutral'}>{r.leadership ? 'Leadership' : 'Team'}</Badge>,
    },
    {
      key: 'active',
      header: 'Status',
      render: (r) => <Badge variant={r.active ? 'available' : 'coming-soon'}>{r.active ? 'Visible' : 'Hidden'}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingMember(r)
              setTeamForm({
                fullName: r.fullName,
                roleTitle: r.roleTitle,
                department: r.department ?? '',
                bio: r.bio,
                leadership: r.leadership,
                linkedinUrl: r.linkedinUrl ?? '',
                displayOrder: r.displayOrder,
                active: r.active,
              })
              setTeamImageFile(null)
              setTeamModal(true)
            }}
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setArchiveTarget({ kind: 'team', id: r.id, label: r.fullName })}>
            <Archive className="w-3.5 h-3.5 text-rose-500" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <Helmet>
        <title>Website CMS | Mavrista Portal</title>
      </Helmet>

      <DashboardShell
        title="Website & About Us CMS"
        subtitle="Manage company profile, mission & vision, team members, statistics, testimonials, and showcase projects"
        actions={
          tab !== 'company' && tab !== 'projects' ? (
            <Button
              size="sm"
              onClick={() => {
                if (tab === 'stats') {
                  setEditingStat(null)
                  setStatForm({ label: '', valueText: '', helperText: '', displayOrder: 0, published: false })
                  setStatModal(true)
                } else if (tab === 'testimonials') {
                  setEditingTest(null)
                  setTestForm({ authorName: '', authorRole: '', organization: '', quote: '', rating: 5, consentGiven: false, published: false })
                  setTestModal(true)
                } else if (tab === 'team') {
                  setEditingMember(null)
                  setTeamForm({ fullName: '', roleTitle: '', department: '', bio: '', leadership: false, linkedinUrl: '', displayOrder: 0, active: true })
                  setTeamImageFile(null)
                  setTeamModal(true)
                }
              }}
            >
              <Plus className="w-4 h-4" />
              Add {tab === 'stats' ? 'Statistic' : tab === 'testimonials' ? 'Testimonial' : 'Member'}
            </Button>
          ) : undefined
        }
      >
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'stats' as const, label: `Statistics (${stats.length})` },
            { id: 'testimonials' as const, label: `Testimonials (${testimonials.length})` },
            { id: 'projects' as const, label: `Project Showcase (${projectsCount})` },
            { id: 'company' as const, label: 'About Us & Mission/Vision' },
            { id: 'team' as const, label: `Team & Leadership (${team.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'stats' &&
          (statsError ? (
            <ErrorState message={statsError} onRetry={loadAll} />
          ) : (
            <DataTable
              data={stats}
              columns={statColumns}
              keyExtractor={(r) => r.id}
              loading={statsLoading}
              searchFilter={(r, q) => r.label.toLowerCase().includes(q) || r.valueText.toLowerCase().includes(q)}
              emptyTitle="No published statistics configured"
              emptyDescription="Add verified company figures when ready to publish them on the website."
            />
          ))}

        {tab === 'testimonials' &&
          (testError ? (
            <ErrorState message={testError} onRetry={loadAll} />
          ) : (
            <DataTable
              data={testimonials}
              columns={testColumns}
              keyExtractor={(r) => r.id}
              loading={testLoading}
              searchFilter={(r, q) => r.authorName.toLowerCase().includes(q) || r.quote.toLowerCase().includes(q)}
              emptyTitle="No testimonials added yet"
              emptyDescription="Only testimonials with explicit consent and published status appear publicly."
            />
          ))}

        {tab === 'projects' && <ProjectShowcaseManager onCountChange={setProjectsCount} />}

        {tab === 'company' &&
          (companyLoading ? (
            <LoadingState label="Loading company profile..." />
          ) : companyError || !companyForm ? (
            <ErrorState message={companyError || 'Company profile unavailable'} onRetry={loadAll} />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Company Information, Mission &amp; Vision</CardTitle>
                <CardDescription>
                  Changes saved here update the public About Us page (`/about`) immediately.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveCompanyProfile} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="Company Name *"
                      value={companyForm.companyName}
                      onChange={(e) => setCompanyForm({ ...companyForm, companyName: e.target.value })}
                      required
                    />
                    <Input
                      label="Location"
                      value={companyForm.location ?? ''}
                      onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                    />
                  </div>
                  <Input
                    label="Hero Headline *"
                    value={companyForm.heroTitle}
                    onChange={(e) => setCompanyForm({ ...companyForm, heroTitle: e.target.value })}
                    required
                  />
                  <Textarea
                    label="Hero Introduction *"
                    rows={2}
                    value={companyForm.heroSubtitle}
                    onChange={(e) => setCompanyForm({ ...companyForm, heroSubtitle: e.target.value })}
                    required
                  />
                  <Textarea
                    label="Company Overview *"
                    rows={3}
                    value={companyForm.overview}
                    onChange={(e) => setCompanyForm({ ...companyForm, overview: e.target.value })}
                    required
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Textarea
                      label="Company Mission *"
                      rows={3}
                      value={companyForm.mission}
                      onChange={(e) => setCompanyForm({ ...companyForm, mission: e.target.value })}
                      required
                    />
                    <Textarea
                      label="Company Vision *"
                      rows={3}
                      value={companyForm.vision}
                      onChange={(e) => setCompanyForm({ ...companyForm, vision: e.target.value })}
                      required
                    />
                  </div>
                  <Textarea
                    label="Core Values (one per line: Title|Description)"
                    rows={4}
                    value={companyForm.coreValues ?? ''}
                    onChange={(e) => setCompanyForm({ ...companyForm, coreValues: e.target.value })}
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Textarea
                      label="What We Do"
                      rows={2}
                      value={companyForm.whatWeDo ?? ''}
                      onChange={(e) => setCompanyForm({ ...companyForm, whatWeDo: e.target.value })}
                    />
                    <Textarea
                      label="Development Methodology"
                      rows={2}
                      value={companyForm.methodologySummary ?? ''}
                      onChange={(e) => setCompanyForm({ ...companyForm, methodologySummary: e.target.value })}
                    />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <Input
                      label="Contact Email"
                      type="email"
                      value={companyForm.contactEmail ?? ''}
                      onChange={(e) => setCompanyForm({ ...companyForm, contactEmail: e.target.value })}
                    />
                    <Input
                      label="MSME Udyam Number"
                      value={companyForm.udyamNumber ?? ''}
                      onChange={(e) => setCompanyForm({ ...companyForm, udyamNumber: e.target.value })}
                      placeholder="Optional"
                    />
                    <Input
                      label="DPIIT Recognition Number"
                      value={companyForm.dpiitNumber ?? ''}
                      onChange={(e) => setCompanyForm({ ...companyForm, dpiitNumber: e.target.value })}
                      placeholder="Optional"
                    />
                  </div>
                  <div className="pt-2">
                    <Button type="submit" disabled={saving}>
                      <Save className="w-4 h-4" />
                      {saving ? 'Saving...' : 'Save Company Profile'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ))}

        {tab === 'team' &&
          (teamError ? (
            <ErrorState message={teamError} onRetry={loadAll} />
          ) : (
            <DataTable
              data={team}
              columns={teamColumns}
              keyExtractor={(r) => r.id}
              loading={teamLoading}
              searchFilter={(r, q) => r.fullName.toLowerCase().includes(q) || r.roleTitle.toLowerCase().includes(q)}
              emptyTitle="No team or leadership profiles added"
              emptyDescription="Add leadership or team member profiles with optional headshot uploads."
            />
          ))}
      </DashboardShell>

      {/* Stat Modal */}
      <Modal open={statModal} onClose={() => setStatModal(false)} title={editingStat ? 'Edit Statistic' : 'Add Company Statistic'}>
        <form onSubmit={handleSaveStat} className="space-y-4">
          <Input label="Display Figure *" value={statForm.valueText} onChange={(e) => setStatForm((p) => ({ ...p, valueText: e.target.value }))} placeholder="e.g. 24" required />
          <Input label="Label *" value={statForm.label} onChange={(e) => setStatForm((p) => ({ ...p, label: e.target.value }))} placeholder="e.g. Technical Domains" required />
          <Input label="Helper Note" value={statForm.helperText} onChange={(e) => setStatForm((p) => ({ ...p, helperText: e.target.value }))} />
          <Input label="Display Order" type="number" value={statForm.displayOrder} onChange={(e) => setStatForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))} />
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={statForm.published} onChange={(e) => setStatForm((p) => ({ ...p, published: e.target.checked }))} />
            Publish on website
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setStatModal(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </div>
        </form>
      </Modal>

      {/* Testimonial Modal */}
      <Modal open={testModal} onClose={() => setTestModal(false)} title={editingTest ? 'Edit Testimonial' : 'Add Testimonial'}>
        <form onSubmit={handleSaveTestimonial} className="space-y-4">
          <Input label="Author Name *" value={testForm.authorName} onChange={(e) => setTestForm((p) => ({ ...p, authorName: e.target.value }))} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Role / Track *" value={testForm.authorRole} onChange={(e) => setTestForm((p) => ({ ...p, authorRole: e.target.value }))} required />
            <Input label="Organization / College" value={testForm.organization} onChange={(e) => setTestForm((p) => ({ ...p, organization: e.target.value }))} />
          </div>
          <Textarea label="Quote *" rows={3} value={testForm.quote} onChange={(e) => setTestForm((p) => ({ ...p, quote: e.target.value }))} required />
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={testForm.consentGiven} onChange={(e) => setTestForm((p) => ({ ...p, consentGiven: e.target.checked }))} />
              Author provided written consent to publish
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={testForm.published} onChange={(e) => setTestForm((p) => ({ ...p, published: e.target.checked }))} />
              Publish on homepage (requires consent)
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setTestModal(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </div>
        </form>
      </Modal>

      {/* Team Member Modal */}
      <Modal open={teamModal} onClose={() => setTeamModal(false)} title={editingMember ? 'Edit Team Member' : 'Add Team / Leadership Member'}>
        <form onSubmit={handleSaveTeamMember} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Full Name *" value={teamForm.fullName} onChange={(e) => setTeamForm((p) => ({ ...p, fullName: e.target.value }))} required />
            <Input label="Role Title *" value={teamForm.roleTitle} onChange={(e) => setTeamForm((p) => ({ ...p, roleTitle: e.target.value }))} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Department" value={teamForm.department} onChange={(e) => setTeamForm((p) => ({ ...p, department: e.target.value }))} placeholder="Engineering / Training" />
            <Input label="Display Order" type="number" value={teamForm.displayOrder} onChange={(e) => setTeamForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))} />
          </div>
          <Textarea label="Bio *" rows={3} value={teamForm.bio} onChange={(e) => setTeamForm((p) => ({ ...p, bio: e.target.value }))} required />
          <Input label="LinkedIn URL" type="url" value={teamForm.linkedinUrl} onChange={(e) => setTeamForm((p) => ({ ...p, linkedinUrl: e.target.value }))} />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Profile Photo (PNG, JPG, WEBP)
            </label>
            <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5">
              <Upload className="w-4 h-4 text-teal-600" />
              <span>{teamImageFile ? teamImageFile.name : editingMember?.profileImagePath ? 'Upload new photo to replace current' : 'Choose profile image...'}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => setTeamImageFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={teamForm.leadership} onChange={(e) => setTeamForm((p) => ({ ...p, leadership: e.target.checked }))} />
              Show in Leadership Profiles
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={teamForm.active} onChange={(e) => setTeamForm((p) => ({ ...p, active: e.target.checked }))} />
              Visible on About Us page
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setTeamModal(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={saving}>{saving ? 'Saving...' : 'Save Member'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        title="Confirm Removal"
        description={`Remove "${archiveTarget?.label}" from public display?`}
        confirmLabel="Remove"
        danger
        loading={saving}
      />
    </>
  )
}
