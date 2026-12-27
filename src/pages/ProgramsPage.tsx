import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, Calendar, Clock, GraduationCap, Layers, Search, Users } from 'lucide-react'
import {
  PROGRAM_CATEGORIES,
  programsApi,
  type TrainingProgramItem,
} from '@/services/programsApi'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'

export default function ProgramsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [programs, setPrograms] = useState<TrainingProgramItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState<string>(searchParams.get('category') || 'ALL')
  const [query, setQuery] = useState('')

  useEffect(() => {
    setCategory(searchParams.get('category') || 'ALL')
  }, [searchParams])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await programsApi.listPublicPrograms()
      setPrograms(data)
    } catch (err: any) {
      setError(err.message || 'Could not load training programs.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set(programs.map((p) => p.category)))
    return ['ALL', ...Array.from(new Set([...PROGRAM_CATEGORIES, ...dynamic]))]
  }, [programs])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return programs.filter((p) => {
      const matchCat = category === 'ALL' || p.category.toLowerCase() === category.toLowerCase()
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        (p.skills ?? '').toLowerCase().includes(q)
      return matchCat && matchQuery
    })
  }, [programs, category, query])

  const selectCategory = (cat: string) => {
    setCategory(cat)
    if (cat === 'ALL') setSearchParams({})
    else setSearchParams({ category: cat })
  }

  return (
    <>
      <Helmet>
        <title>Training Programs &amp; Internships | Mavrista Technologies</title>
        <meta
          name="description"
          content="Explore database-backed Mavrista training programs across Java, Full Stack Java, Python, Web, React, Data Science, AI, ML, Mobile, and UI/UX Design."
        />
      </Helmet>

      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
              Training Program Management
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">
              Structured Training &amp; Internship Programs
            </h1>
            <p className="text-slate-300 text-lg">
              Live batches, module-by-module syllabi, real projects, and verifiable certification across 10 core engineering tracks.
            </p>
          </div>
          <Link to="/courses">
            <Button variant="outline" size="md" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white">
              View All 25 Free Internship Courses
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-navy-950 min-h-[60vh] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Search + Category Pills */}
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search programs or technologies..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                    category.toLowerCase() === cat.toLowerCase()
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  {cat === 'ALL' ? 'All Programs' : cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingState label="Loading training programs..." />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching training programs"
              description="Try another category or clear your search filter."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((prog) => (
                <Card key={prog.id} className="flex flex-col card-hover">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge variant="neutral">{prog.category}</Badge>
                      <Badge variant={prog.enrollmentOpen ? 'available' : 'coming-soon'}>
                        {prog.enrollmentOpen ? 'Enrollment Open' : 'Enrollment Closed'}
                      </Badge>
                    </div>
                    <CardTitle>{prog.title}</CardTitle>
                    <CardDescription>{prog.shortDescription}</CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-teal-600 shrink-0" />
                      <span><strong>Duration:</strong> {prog.durationOptions}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-teal-600 shrink-0" />
                      <span><strong>Skill Level:</strong> {prog.skillLevel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-teal-600 shrink-0" />
                      <span><strong>Delivery:</strong> {prog.deliveryMethod}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-teal-600 shrink-0" />
                      <span><strong>Eligibility:</strong> {prog.eligibility}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>
                        <strong>Batches:</strong> {prog.availableBatchCount} open ({prog.totalAvailableSeats} seats)
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="justify-between gap-2">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 block">Program Fee</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {Number(prog.feeInr) === 0 ? 'Free' : `₹${Number(prog.feeInr).toLocaleString('en-IN')}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link to={`/programs/${prog.slug}`}>
                        <Button size="sm" variant="outline">View Details</Button>
                      </Link>
                      {prog.enrollmentOpen && (
                        <Link to={`/programs/${prog.slug}#apply`}>
                          <Button size="sm">Apply</Button>
                        </Link>
                      )}
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
