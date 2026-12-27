import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Rocket,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react'
import { aboutCmsApi, type AboutPayload } from '@/services/aboutCmsApi'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { TeamMemberCard } from '@/components/about/TeamMemberCard'

const METHODOLOGY_STEPS = [
  { step: '01', title: 'Discovery & Architecture', desc: 'Requirements analysis, relational schema modeling, and security boundaries.' },
  { step: '02', title: 'Modular Engineering', desc: 'Clean TypeScript frontend and layered Spring Boot REST API implementation.' },
  { step: '03', title: 'Verification & Review', desc: 'Automated validation tests, RBAC audits, and peer code reviews.' },
  { step: '04', title: 'Deployment & Support', desc: 'CI/CD cloud rollout, performance monitoring, and SLA technical support.' },
]

const TECH_EXPERTISE = [
  { area: 'Frontend & Mobile', stack: 'React, Next.js, TypeScript, Tailwind CSS, Android Java' },
  { area: 'Backend & APIs', stack: 'Java Spring Boot, Node.js, Express/NestJS, JWT & RBAC' },
  { area: 'Data & Storage', stack: 'MySQL, PostgreSQL, Redis, S3 / Cloudinary' },
  { area: 'Cloud, DevOps & AI', stack: 'Docker, GitHub Actions, AWS, Python ML & LLM Workflows' },
]

export default function AboutPage() {
  const [data, setData] = useState<AboutPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const payload = await aboutCmsApi.getPublicAbout()
      setData(payload)
    } catch (err: any) {
      setError(err.message || 'Unable to load company profile.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const parsedCoreValues = useMemo(() => {
    const raw = data?.companyProfile.coreValues
    if (!raw) return []
    return raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...rest] = line.split('|')
        return { title: title.trim(), desc: rest.join('|').trim() }
      })
  }, [data?.companyProfile.coreValues])

  const cp = data?.companyProfile

  return (
    <>
      <Helmet>
        <title>About Us — {cp?.companyName ?? 'Mavrista Technologies'}</title>
        <meta
          name="description"
          content={
            cp?.heroSubtitle ??
            'About Mavrista Technologies: our mission, vision, leadership, custom IT engineering services, and structured technical internship programs.'
          }
        />
        <link rel="canonical" href="https://www.mavrista.com/about" />
      </Helmet>

      {/* 1. Hero Section with Company Introduction */}
      <section className="bg-navy-900 text-white pt-28 pb-16 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3 mb-5">
            <div className="seal-badge">
              <Building2 className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
              MSME Registered Organization
            </div>
            <div className="seal-badge">
              <Rocket className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
              Startup India (DPIIT) Recognized
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 max-w-4xl">
            {cp?.heroTitle ?? 'About Mavrista Technologies'}
          </h1>
          <p className="text-slate-300 max-w-3xl text-lg leading-relaxed">
            {cp?.heroSubtitle ??
              'Delivering production software solutions and structured technical internships backed by verifiable registrations.'}
          </p>
        </div>
      </section>

      {loading ? (
        <div className="bg-slate-50 dark:bg-navy-950 py-20">
          <LoadingState label="Loading company profile..." />
        </div>
      ) : error || !cp ? (
        <div className="bg-slate-50 dark:bg-navy-950 py-20">
          <ErrorState message={error ?? 'Company profile unavailable.'} onRetry={load} />
        </div>
      ) : (
        <div className="bg-slate-50 dark:bg-navy-950">
          {/* Dynamic Admin-Managed Statistics */}
          {data.stats.length > 0 && (
            <section className="bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800 py-10" aria-label="Company statistics">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                {data.stats.map((stat) => (
                  <div key={stat.id}>
                    <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">{stat.valueText}</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{stat.label}</p>
                    {stat.helperText && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stat.helperText}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
            {/* 2. Company Overview & Official Registrations */}
            <section aria-labelledby="overview-heading" className="grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <Badge variant="info">Company Overview</Badge>
                <h2 id="overview-heading" className="text-3xl font-bold text-navy-900 dark:text-white">
                  Who We Are
                </h2>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {cp.overview}
                </p>
                <div className="flex flex-wrap gap-6 pt-2 text-sm text-slate-600 dark:text-slate-300">
                  {cp.location && (
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      {cp.location}
                    </span>
                  )}
                  {cp.contactEmail && (
                    <a href={`mailto:${cp.contactEmail}`} className="inline-flex items-center gap-2 hover:text-teal-600 dark:hover:text-teal-400">
                      <Mail className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      {cp.contactEmail}
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 grid gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                      <CardTitle className="text-base">MSME Registered</CardTitle>
                    </div>
                    <CardDescription>Ministry of MSME, Govt. of India</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs space-y-1.5">
                    {cp.udyamNumber && (
                      <p className="font-mono text-slate-700 dark:text-slate-200">Udyam: {cp.udyamNumber}</p>
                    )}
                    <a
                      href="https://udyamregistration.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400 hover:underline"
                    >
                      Verify on udyamregistration.gov.in <ExternalLink className="w-3 h-3" />
                    </a>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2.5">
                      <Rocket className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                      <CardTitle className="text-base">Startup India (DPIIT) Recognized</CardTitle>
                    </div>
                    <CardDescription>DPIIT, Ministry of Commerce &amp; Industry</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs space-y-1.5">
                    {cp.dpiitNumber && (
                      <p className="font-mono text-slate-700 dark:text-slate-200">DPIIT Ref: {cp.dpiitNumber}</p>
                    )}
                    <a
                      href="https://www.startupindia.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400 hover:underline"
                    >
                      Verify on startupindia.gov.in <ExternalLink className="w-3 h-3" />
                    </a>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* 3 & 4. Mission & Vision */}
            <section aria-labelledby="mission-vision-heading" className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-2">
                    <Target className="w-5 h-5" />
                  </div>
                  <CardTitle id="mission-vision-heading">Company Mission</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{cp.mission}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2">
                    <Compass className="w-5 h-5" />
                  </div>
                  <CardTitle>Company Vision</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{cp.vision}</p>
                </CardContent>
              </Card>
            </section>

            {/* 5. Core Values */}
            {parsedCoreValues.length > 0 && (
              <section aria-labelledby="values-heading">
                <div className="mb-8">
                  <Badge variant="new" className="mb-2">Principles</Badge>
                  <h2 id="values-heading" className="text-3xl font-bold text-navy-900 dark:text-white">
                    Our Core Values
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {parsedCoreValues.map((val) => (
                    <Card key={val.title}>
                      <CardHeader className="pb-2">
                        <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-1" />
                        <CardTitle className="text-base">{val.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{val.desc}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* 6, 7 & 8. What We Do: IT Services + Software Training */}
            <section aria-labelledby="what-we-do-heading" className="space-y-8">
              <div className="max-w-3xl">
                <Badge variant="info" className="mb-2">What We Do</Badge>
                <h2 id="what-we-do-heading" className="text-3xl font-bold text-navy-900 dark:text-white mb-3">
                  Dual Focus: Engineering Services &amp; Technical Training
                </h2>
                {cp.whatWeDo && (
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{cp.whatWeDo}</p>
                )}
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-2">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <CardTitle>IT Services</CardTitle>
                    <CardDescription>{cp.itServicesSummary}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {data.services.map((s) => (
                        <Badge key={s.id} variant="neutral">{s.title}</Badge>
                      ))}
                    </div>
                    <Link to="/services" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400 pt-2">
                      Explore IT Services <ArrowRight className="w-4 h-4" />
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <CardTitle>Software Training &amp; Internships</CardTitle>
                    <CardDescription>{cp.softwareTrainingSummary}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {data.domains.map((d) => (
                        <Badge key={d.id} variant="neutral">{d.title}</Badge>
                      ))}
                    </div>
                    <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400 pt-2">
                      Browse Training Programs <ArrowRight className="w-4 h-4" />
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* 9 & 10. Technology Expertise & Development Methodology */}
            <section aria-labelledby="tech-method-heading" className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 mb-1">
                    <Cpu className="w-5 h-5" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Technology Expertise</span>
                  </div>
                  <CardTitle id="tech-method-heading">Modern Production Stack</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {TECH_EXPERTISE.map((t) => (
                    <div key={t.area} className="rounded-xl bg-slate-50 dark:bg-navy-950 p-3.5 border border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.area}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-1">{t.stack}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 mb-1">
                    <GitBranch className="w-5 h-5" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Development Methodology</span>
                  </div>
                  <CardTitle>How We Deliver</CardTitle>
                  {cp.methodologySummary && <CardDescription>{cp.methodologySummary}</CardDescription>}
                </CardHeader>
                <CardContent className="space-y-3">
                  {METHODOLOGY_STEPS.map((m) => (
                    <div key={m.step} className="flex items-start gap-3">
                      <span className="px-2 py-1 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-mono font-bold">
                        {m.step}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{m.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{m.desc}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </section>

            {/* 11. Why Choose Us */}
            <section aria-labelledby="why-heading">
              <div className="mb-6">
                <Badge variant="new" className="mb-2">Differentiators</Badge>
                <h2 id="why-heading" className="text-3xl font-bold text-navy-900 dark:text-white mb-2">
                  Why Choose Mavrista
                </h2>
                {cp.whyChooseUsSummary && (
                  <p className="text-slate-600 dark:text-slate-300 max-w-3xl">{cp.whyChooseUsSummary}</p>
                )}
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: Layers, title: 'Clean Modular Architecture', desc: 'Maintainable systems designed for real-world scale.' },
                  { icon: CheckCircle2, title: 'Verified Governance', desc: 'Authentic MSME & DPIIT backing and auditable credentials.' },
                  { icon: Award, title: 'Rubric-Driven Mentorship', desc: 'Objective code reviews and structured feedback.' },
                  { icon: Users, title: 'Transparent Policies', desc: 'Clear schedules, grace periods, and zero hidden commitments.' },
                ].map(({ icon: Icon, title, desc }) => (
                  <Card key={title}>
                    <CardHeader className="pb-2">
                      <Icon className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-1" />
                      <CardTitle className="text-base">{title}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* 12 & 13. Leadership Profiles & Team Members (DB-driven) */}
            <section aria-labelledby="leadership-heading" className="space-y-12">
              {data.leadership.length > 0 && (
                <div>
                  <div className="mb-6">
                    <Badge variant="info" className="mb-2">Leadership</Badge>
                    <h2 id="leadership-heading" className="text-3xl font-bold text-navy-900 dark:text-white">
                      Leadership Profiles
                    </h2>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data.leadership.map((member) => (
                      <TeamMemberCard key={member.id} member={member} />
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-6">
                  <Badge variant="new" className="mb-2">People</Badge>
                  <h2 className="text-3xl font-bold text-navy-900 dark:text-white">
                    Engineering &amp; Mentorship Team
                  </h2>
                </div>
                {data.teamMembers.length === 0 && data.leadership.length === 0 ? (
                  <Card>
                    <CardContent>
                      <EmptyState
                        title="No team profiles published yet"
                        description="Administrators can add leadership and team member profiles with photos from the Website CMS portal."
                      />
                    </CardContent>
                  </Card>
                ) : data.teamMembers.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Additional team member profiles are managed via the Website CMS portal.
                  </p>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data.teamMembers.map((member) => (
                      <TeamMemberCard key={member.id} member={member} />
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* 14. Call-to-Action Section */}
          <section className="bg-navy-900 text-white py-16">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
              <h2 className="text-3xl font-bold">Ready to Collaborate With {cp.companyName}?</h2>
              <p className="text-slate-300 max-w-2xl mx-auto">
                Start a custom software build, partner with us for college cohorts, or apply for a structured technical internship.
              </p>
              <div className="flex flex-wrap justify-center gap-3.5">
                <Link to="/services">
                  <Button variant="primary" size="lg">Start a Project</Button>
                </Link>
                <Link to="/courses">
                  <Button variant="outline" size="lg" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white">
                    Explore Training
                  </Button>
                </Link>
                <Link to="/apply">
                  <Button variant="secondary" size="lg">Apply Now</Button>
                </Link>
                <Link to="/contact">
                  <Button variant="ghost" size="lg" className="text-teal-300 hover:text-teal-200 hover:bg-white/10">
                    Contact Us →
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
