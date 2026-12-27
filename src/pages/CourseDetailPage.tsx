import { useEffect, useState } from 'react'
import { useParams, Navigate, Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { COURSES } from '@/data/courses'
import { buildCourseSchema } from '@/lib/schema'
import { Badge } from '@/components/ui/Badge'
import { getRoadmapForCourse } from '@/data/domainRoadmaps'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { courseEnrollmentApi, type CourseEnrollmentStatus } from '@/services/courseEnrollmentApi'
import { CheckCircle2, ArrowRight, ExternalLink, Lock } from 'lucide-react'

const PROGRAM_WEEKS = [
  {
    week: 'Week 1',
    title: 'Foundations & Theory',
    description:
      'Core study material, reading notes, and a knowledge-check quiz to assess your baseline understanding. No prior experience required.',
  },
  {
    week: 'Week 2',
    title: 'Hands-on Task 1',
    description:
      'A practical domain-specific mini-task. Instructions and requirements are provided; completion is the main focus.',
  },
  {
    week: 'Week 3',
    title: 'Hands-on Task 2',
    description:
      'A more intermediate task requiring increased independent implementation. Builds directly on Week 2 skills.',
  },
  {
    week: 'Week 4',
    title: 'Hands-on Task 3',
    description:
      'Complete and optimize your third weekly task. A 5-day grace period beyond Day 30 is available for Week 4 final submission.',
  },
]

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { user, isStaff } = useAuth()
  const { showToast } = useToast()
  const course = COURSES.find((c) => c.slug === slug)

  const [activeEnrollment, setActiveEnrollment] = useState<CourseEnrollmentStatus | null>(null)
  const [selectedMonths, setSelectedMonths] = useState<1 | 3 | 6>(1)
  const [enrolling, setEnrolling] = useState(false)

  useEffect(() => {
    if (!user || isStaff) return
    courseEnrollmentApi.getActiveEnrollment()
      .then((res) => setActiveEnrollment(res))
      .catch(() => {})
  }, [user, isStaff])

  if (!course) return <Navigate to="/courses" replace />

  const PLAN_SCHEDULE: Record<1 | 3 | 6, { label: string; desc: string; days: number[] }> = {
    1: {
      label: '1 Month (Recommended)',
      desc: 'Intensive 30-day schedule + 5-day grace period',
      days: [4, 9, 15, 22, 30],
    },
    3: {
      label: '3 Months',
      desc: 'Structured 90-day pace with deeper practice',
      days: [14, 30, 50, 70, 90],
    },
    6: {
      label: '6 Months',
      desc: 'Extended 180-day mastery track',
      days: [25, 55, 95, 140, 180],
    },
  }

  const handleEnroll = async () => {
    setEnrolling(true)
    try {
      await courseEnrollmentApi.enroll({
        courseSlug: course.slug,
        courseTitle: course.title,
        courseCategory: course.category,
        durationMonths: selectedMonths,
      })
      showToast('Enrolled Successfully!', {
        description: `5 tasks scheduled on your ${selectedMonths}-Month Plan for ${course.title}.`,
        variant: 'success',
      })
      navigate('/student')
    } catch (err: any) {
      showToast('Enrollment Failed', { description: err.message, variant: 'error' })
    } finally {
      setEnrolling(false)
    }
  }

  const courseSchema = buildCourseSchema({
    title: course.title,
    description: course.description,
    slug: course.slug,
  })

  const isAvailable = course.status === 'available'

  return (
    <>
      <Helmet>
        <title>{course.title} — Internship Program | Mavrista</title>
        <meta
          name="description"
          content={`${course.description} Apply free for the Mavrista ${course.title} internship. MSME Registered & Startup India recognized certificates.`}
        />
        <link rel="canonical" href={`https://www.mavrista.com/courses/${course.slug}`} />
      </Helmet>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />

      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant={isAvailable ? 'available' : 'coming-soon'}>
              {isAvailable ? 'Available now' : 'Coming soon'}
            </Badge>
            <Badge variant="neutral">{course.category}</Badge>
          </div>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {course.title}
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">{course.description}</p>

          <div className="flex flex-wrap gap-5 mt-6 text-sm text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-400" aria-hidden="true" />
              Grace period: 5 days
            </span>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-10">
              {/* Skills */}
              <section aria-labelledby="skills-heading">
                <h2 id="skills-heading" className="text-xl font-bold text-navy-900 mb-4">
                  Skills you will build
                </h2>
                <div className="flex flex-wrap gap-2">
                  {course.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-mono"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>

              {/* Domain-Specific 5-Task Roadmap */}
              <section aria-labelledby="roadmap-heading" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
                    Aligned Domain Path: {getRoadmapForCourse(course.slug).title}
                  </p>
                  <h2 id="roadmap-heading" className="text-xl font-bold text-navy-900 mt-1">
                    Your Unique 5-Task Learning Roadmap
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Enrolling automatically assigns these 5 course-aligned tasks with runnable code exercises and project Codespaces.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  {getRoadmapForCourse(course.slug).steps.map((s) => (
                    <div key={s.step} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                      <span className="text-[10px] font-mono font-bold text-teal-600 uppercase">{s.step}</span>
                      <p className="text-xs font-bold text-navy-900 leading-snug">{s.title}</p>
                      <p className="text-[11px] text-slate-500 leading-snug">{s.detail}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Program structure */}
              <section aria-labelledby="structure-heading">
                <h2 id="structure-heading" className="text-xl font-bold text-navy-900 mb-5">
                  Program structure — 4 weeks
                </h2>
                <ol className="space-y-4" aria-label="Program timeline">
                  {PROGRAM_WEEKS.map((step, i) => (
                    <li
                      key={step.week}
                      className="flex gap-4 bg-white border border-slate-200 rounded-xl p-5"
                    >
                      <div
                        className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center text-sm font-bold"
                        aria-hidden="true"
                      >
                        {i + 1}
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-0.5">
                          {step.week}
                        </p>
                        <p className="font-semibold text-navy-900 mb-1">{step.title}</p>
                        <p className="text-sm text-slate-500 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                {/* Grace period callout */}
                <div className="mt-4 bg-teal-50 border border-teal-200 rounded-xl p-4 text-sm text-teal-800">
                  <strong>Grace period policy:</strong> A 5-day grace window is available for
                  the Week 4 final submission only. All weekly tasks must be submitted within their designated window.
                </div>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5" aria-label="Course enrollment sidebar">
              {/* Enrollment card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sticky top-20">
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">
                  Enrollment
                </p>
                <p className="text-xl font-bold text-navy-900 mb-1">Free to join</p>
                <p className="text-xs text-slate-500 mb-5">
                  Certificate processing fee is only required if you choose to download your completion certificate.
                </p>

                {isAvailable ? (
                  !user ? (
                    <Link to={`/login?course=${course.slug}`}>
                      <span
                        id={`enroll-cta-${course.slug}`}
                        className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-sm transition-colors"
                      >
                        Login to Enroll (Free)
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </Link>
                  ) : activeEnrollment?.courseSlug === course.slug ? (
                    <Link to="/student">
                      <span className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm transition-colors">
                        <CheckCircle2 className="w-4 h-4" /> Enrolled · Open 5 Tasks ({activeEnrollment.progressPercent}%)
                      </span>
                    </Link>
                  ) : activeEnrollment ? (
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
                        <Lock className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>
                          You are currently enrolled in <strong>{activeEnrollment.courseTitle}</strong>. Only one active course is allowed at a time.
                        </span>
                      </div>
                      <Link to="/student" className="block text-center px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800">
                        Go to Active Course Dashboard
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Choose Course Time Plan
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {([1, 3, 6] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setSelectedMonths(m)}
                              className={`px-2 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                selectedMonths === m
                                  ? 'bg-teal-600 text-white border-teal-600'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400'
                              }`}
                            >
                              {m} {m === 1 ? 'Month' : 'Months'}
                            </button>
                          ))}
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
                          <p className="font-semibold text-navy-900">{PLAN_SCHEDULE[selectedMonths].label}</p>
                          <p>{PLAN_SCHEDULE[selectedMonths].desc}</p>
                          <p className="font-mono text-[10px] text-teal-700">
                            5 Task Checkpoints: Day {PLAN_SCHEDULE[selectedMonths].days.join(' → Day ')}
                          </p>
                        </div>
                      </div>

                      <button
                        id={`enroll-cta-${course.slug}`}
                        type="button"
                        disabled={enrolling}
                        onClick={handleEnroll}
                        className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl font-semibold text-sm transition-colors cursor-pointer"
                      >
                        {enrolling ? 'Creating 5 Course Tasks...' : `Enroll (${selectedMonths}-Month Plan)`}
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )
                ) : (
                  <div className="text-center py-3 text-slate-400 text-sm bg-slate-50 border border-slate-200 rounded-xl">
                    Content in preparation — check back soon
                  </div>
                )}

                <div className="mt-5 space-y-2.5 text-xs text-slate-500">
                  {[
                    'All UG streams welcome',
                    'Verifiable certificate on completion',
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" aria-hidden="true" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Certification */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 text-sm">
                <p className="font-semibold text-navy-900 mb-2">Certificate</p>
                <p className="text-slate-500 text-xs leading-relaxed mb-3">
                  Issued by an MSME Registered &amp; Startup India (DPIIT) Recognized Organization.
                  Certificate authenticity is independently verifiable.
                </p>
                <Link
                  to="/certification"
                  className="inline-flex items-center gap-1 text-teal-600 hover:underline text-xs"
                >
                  Learn about certification
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  )
}
