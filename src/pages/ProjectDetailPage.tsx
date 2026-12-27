import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FileText,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Target,
  AlertCircle,
} from 'lucide-react'
import {
  resolvePublicMediaUrl,
  showcaseProjectsApi,
  type ShowcaseProjectDetail,
} from '@/services/showcaseProjectsApi'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { ErrorState, LoadingState } from '@/components/ui/States'

function splitLines(raw?: string | null): string[] {
  if (!raw) return []
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

function parseModules(raw?: string | null): Array<{ title: string; description: string }> {
  return splitLines(raw).map((line) => {
    const idx = line.indexOf('|')
    if (idx === -1) return { title: line, description: '' }
    return {
      title: line.slice(0, idx).trim(),
      description: line.slice(idx + 1).trim(),
    }
  })
}

function formatLabel(val?: string | null): string {
  if (!val) return ''
  return val
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [project, setProject] = useState<ShowcaseProjectDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!slug) return
    setLoading(true)
    setError(null)
    try {
      const data = await showcaseProjectsApi.getPublicProjectBySlug(slug)
      setProject(data)
    } catch (err: any) {
      setError(err.message || 'Showcase project not found.')
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    load()
  }, [load])

  if (loading) {
    return (
      <div className="pt-28 pb-20 min-h-screen bg-slate-50 dark:bg-navy-950">
        <div className="max-w-5xl mx-auto px-4">
          <LoadingState label="Loading project showcase details..." />
        </div>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="pt-28 pb-20 min-h-screen bg-slate-50 dark:bg-navy-950">
        <div className="max-w-3xl mx-auto px-4">
          <ErrorState message={error || 'Project not found.'} onRetry={load} />
          <div className="mt-6 text-center">
            <Link to="/projects">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4" /> Back to Project Showcase
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const stack = project.techStack
    ? project.techStack.split(',').map((s) => s.trim()).filter(Boolean)
    : []
  const objectives = splitLines(project.objectives)
  const features = splitLines(project.features)
  const modules = parseModules(project.functionalModules)
  const outcomes = splitLines(project.learningOutcomes)
  const docsLines = splitLines(project.documentation)
  const thumbUrl = resolvePublicMediaUrl(project.thumbnailUrl)
  const screenshots = (project.screenshotUrls ?? [])
    .map((u) => resolvePublicMediaUrl(u))
    .filter((u): u is string => Boolean(u))

  return (
    <>
      <Helmet>
        <title>{project.title} | Project Showcase | Mavrista Technologies</title>
        <meta name="description" content={project.description} />
      </Helmet>

      {/* Hero */}
      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-teal-300 hover:text-teal-200 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All Showcase Projects
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className={thumbUrl ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge variant="new" className="bg-teal-900 text-teal-300 border-teal-700">
                  {project.category}
                </Badge>
                <Badge variant="info">{formatLabel(project.difficultyLevel)}</Badge>
                <Badge variant={project.status === 'COMPLETED' ? 'success' : 'warning'}>
                  {formatLabel(project.status)}
                </Badge>
                {project.featured && <Badge variant="neutral">Featured</Badge>}
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold mb-4 leading-tight">{project.title}</h1>
              <p className="text-slate-300 text-lg leading-relaxed mb-6">{project.description}</p>

              {stack.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-8">
                  {stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-md bg-white/10 border border-white/15 text-xs font-mono text-teal-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <Link to="/contact">
                  <Button variant="primary" size="md">
                    Start a Similar Project
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/internships">
                  <Button variant="outline" size="md">
                    Explore Internship Tracks
                  </Button>
                </Link>
              </div>
            </div>

            {thumbUrl && (
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-navy-950 shadow-2xl">
                  <img
                    src={thumbUrl}
                    alt={`${project.title} thumbnail`}
                    className="w-full h-64 sm:h-72 object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Details Content */}
      <section className="bg-slate-50 dark:bg-navy-950 py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Overview & Problem Statement */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <FolderKanban className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <CardTitle>Project Overview</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {project.overview || project.description}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  <CardTitle>Problem Statement</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {project.problemStatement ||
                    'Designed to address real-world workflow fragmentation, data integrity gaps, and scalable system execution.'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Objectives & Features */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {objectives.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2.5">
                    <Target className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    <CardTitle>Objectives</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {objectives.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {features.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    <CardTitle>Key Features</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {features.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Functional Modules */}
          {modules.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <Cpu className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <CardTitle>Functional Modules</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {modules.map((mod, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950"
                    >
                      <p className="font-semibold text-sm text-slate-900 dark:text-white mb-1.5">
                        {mod.title}
                      </p>
                      {mod.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {mod.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Architecture & Technologies */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7">
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <CardTitle>Architecture Overview</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {project.architectureOverview ||
                    'Modular client-server architecture separating presentation components, validated REST APIs, and relational persistence.'}
                </p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Technologies Used</CardTitle>
              </CardHeader>
              <CardContent>
                {stack.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">Managed via portfolio configuration.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Learning Outcomes & Documentation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {outcomes.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    <CardTitle>Learning Outcomes</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {outcomes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Card className={outcomes.length === 0 ? 'lg:col-span-2' : ''}>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <CardTitle>Documentation &amp; Setup Guide</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {docsLines.length > 0 ? (
                  <div className="space-y-2 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-300">
                    {docsLines.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    High-level documentation only; confidential student submissions and proprietary client source repositories are kept private.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Screenshots Gallery */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <ImageIcon className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <CardTitle>Project Screenshots</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {screenshots.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {screenshots.map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setLightboxUrl(url)}
                      className="group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 text-left cursor-pointer"
                    >
                      <img
                        src={url}
                        alt={`${project.title} screenshot ${idx + 1}`}
                        className="w-full h-48 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                      <div className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                        Screenshot {idx + 1} · Click to enlarge
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No screenshots uploaded for this showcase entry yet. Administrators can upload screenshots from the Admin CMS Portfolio tab.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Lightbox Modal */}
      <Modal
        open={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl(null)}
        title={`${project.title} — Screenshot`}
      >
        {lightboxUrl && (
          <img
            src={lightboxUrl}
            alt="Enlarged project screenshot"
            className="w-full max-h-[75vh] object-contain rounded-lg"
          />
        )}
      </Modal>
    </>
  )
}
