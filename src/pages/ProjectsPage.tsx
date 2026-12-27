import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, FolderKanban, Search } from 'lucide-react'
import {
  resolvePublicMediaUrl,
  showcaseProjectsApi,
  type ProjectCategory,
} from '@/services/showcaseProjectsApi'
import type { ShowcaseProject } from '@/services/homepageCmsApi'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

function formatLabel(val?: string | null): string {
  if (!val) return ''
  return val
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ShowcaseProject[]>([])
  const [dbCategories, setDbCategories] = useState<ProjectCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState('ALL')
  const [difficulty, setDifficulty] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const payload = await showcaseProjectsApi.getPublicPortfolio()
      setDbCategories(payload.categories ?? [])
      setProjects(payload.projects ?? [])
    } catch (err: any) {
      setError(err.message || 'Could not load project portfolio.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const categories = useMemo(() => {
    const ordered = dbCategories.map((c) => c.name)
    for (const p of projects) {
      if (p.category && !ordered.includes(p.category)) {
        ordered.push(p.category)
      }
    }
    return ['ALL', ...ordered]
  }, [dbCategories, projects])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return projects.filter((p) => {
      if (category !== 'ALL' && p.category !== category) return false
      if (difficulty !== 'ALL' && (p.difficultyLevel ?? 'INTERMEDIATE') !== difficulty) return false
      if (statusFilter !== 'ALL' && (p.status ?? 'COMPLETED') !== statusFilter) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.techStack ?? '').toLowerCase().includes(q)
      )
    })
  }, [projects, category, difficulty, statusFilter, search])

  return (
    <>
      <Helmet>
        <title>Project Showcase | Mavrista Technologies</title>
        <meta
          name="description"
          content="Explore public software engineering, Java, Python, Full Stack, AI/ML, Mobile, Database, and Enterprise project showcases built by Mavrista Technologies."
        />
      </Helmet>

      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
              Engineering Portfolio
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">Project Showcase</h1>
            <p className="text-slate-300 text-lg">
              Public architecture case studies and technical blueprints across Web, Full Stack, Java, Python, AI/ML, Mobile, Database, and Enterprise systems.
            </p>
          </div>
          <Link to="/final-year-projects">
            <Button variant="outline" size="md">
              Academic Major &amp; Minor Projects
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-navy-950 min-h-[60vh] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Filters */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects by title, technology, or description..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="md:col-span-3">
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  aria-label="Filter by difficulty"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200"
                >
                  <option value="ALL">All Difficulty Levels</option>
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="ACTIVE">Active</option>
                  <option value="IN_DEVELOPMENT">In Development</option>
                </select>
              </div>
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                      category === cat
                        ? 'bg-teal-600 text-white'
                        : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-teal-500/40'
                    }`}
                  >
                    {cat === 'ALL' ? 'All Categories' : cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loading ? (
            <LoadingState label="Loading project showcase..." />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching showcase projects"
              description="Try clearing a filter or check back soon as administrators publish new portfolio builds."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((proj) => {
                const stack = proj.techStack
                  ? proj.techStack.split(',').map((s) => s.trim()).filter(Boolean)
                  : []
                const thumbUrl = resolvePublicMediaUrl(proj.thumbnailUrl)
                const detailSlug = proj.slug || proj.id

                return (
                  <Card key={proj.id} className="flex flex-col overflow-hidden card-hover">
                    {/* Thumbnail */}
                    {thumbUrl ? (
                      <div className="h-44 w-full overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-navy-900">
                        <img
                          src={thumbUrl}
                          alt={proj.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-36 w-full bg-gradient-to-br from-navy-900 via-navy-800 to-teal-950 border-b border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-2">
                          <div className="p-2 rounded-lg bg-teal-500/15 text-teal-300 border border-teal-400/20">
                            <FolderKanban className="w-4 h-4" />
                          </div>
                          {proj.featured && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500/20 text-teal-200 border border-teal-400/30">
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-mono text-teal-200/80 truncate">{proj.category}</p>
                      </div>
                    )}

                    <CardHeader>
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        <Badge variant="neutral">{proj.category}</Badge>
                        {proj.difficultyLevel && (
                          <Badge variant="info">{formatLabel(proj.difficultyLevel)}</Badge>
                        )}
                        {proj.status && (
                          <Badge variant={proj.status === 'COMPLETED' ? 'success' : 'warning'}>
                            {formatLabel(proj.status)}
                          </Badge>
                        )}
                      </div>
                      <CardTitle>{proj.title}</CardTitle>
                      <CardDescription className="line-clamp-3">{proj.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="flex-1">
                      <div className="flex flex-wrap gap-1.5">
                        {stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-300 text-xs font-mono"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </CardContent>

                    <CardFooter>
                      <Link to={`/projects/${detailSlug}`} className="w-full">
                        <Button type="button" variant="outline" size="sm" className="w-full justify-center">
                          View Details
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
