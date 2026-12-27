import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  CheckCircle2,
  Building2,
  Rocket,
  Shield,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Star,
  Briefcase,
  FolderKanban,
  Cpu,
  Target,
  Award,
  Send,
  Quote,
} from 'lucide-react'
import { getServiceIcon } from '@/components/services/serviceIcons'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { CourseCard } from '@/components/ui/CourseCard'
import { Timeline } from '@/components/ui/Timeline'
import { Accordion } from '@/components/ui/Accordion'
import { Input, Textarea } from '@/components/ui/FormFields'
import { LoadingState } from '@/components/ui/States'
import { COURSES } from '@/data/courses'
import { FAQ_ITEMS } from '@/data/faq'
import { buildFaqSchema } from '@/lib/schema'
import { homepageCmsApi, type HomepagePayload } from '@/services/homepageCmsApi'
import { servicesApi } from '@/services/servicesApi'
import { trainerManagerApi, type WebsiteAnnouncement } from '@/services/platformAdminApi'
import { useToast } from '@/context/ToastContext'

const previewCourses = COURSES.filter((c) => c.status === 'available').slice(0, 6)
const homeFaq = FAQ_ITEMS.slice(0, 5)

const TECH_STACK_CATEGORIES = [
  { name: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'HTML5 / CSS3'] },
  { name: 'Backend', items: ['Java Spring Boot', 'Node.js', 'Express / NestJS', 'REST & JWT Auth'] },
  { name: 'Database', items: ['MySQL', 'PostgreSQL', 'Prisma / JPA', 'Redis'] },
  { name: 'Cloud', items: ['AWS (EC2, S3)', 'Cloudinary', 'Managed Hosting', 'CDN & SSL'] },
  { name: 'DevOps', items: ['Docker', 'GitHub Actions CI/CD', 'Linux / Nginx', 'Monitoring'] },
  { name: 'Programming Languages', items: ['Java', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'C / C++'] },
]

const WHY_CHOOSE_US = [
  {
    title: 'Practical Approach',
    desc: 'Hands-on engineering deliverables and real-world architectures over passive slides.',
  },
  {
    title: 'Modern Technology',
    desc: 'Production stacks across React, Java Spring Boot, Python, Cloud, and AI automation.',
  },
  {
    title: 'Structured Processes',
    desc: 'Clear weekly milestones, grading rubrics, and transparent delivery checkpoints.',
  },
  {
    title: 'Technical Expertise',
    desc: 'Mentor-reviewed implementations and clean modular codebases built to scale.',
  },
  {
    title: 'Measurable Outcomes',
    desc: 'Verifiable MSME & DPIIT recognized credentials and deployable business software.',
  },
]

const FEATURED_TRAINING_TRACKS = [
  { title: 'Internship Programs', slug: '/courses', desc: '1, 2, and 3-month structured internship tracks with 5-day grace period.' },
  { title: 'Software Development Training', slug: '/courses/software-testing', desc: 'SDLC, clean architecture, testing, and production engineering habits.' },
  { title: 'Full-Stack Development', slug: '/courses/full-stack-java', desc: 'Frontend UI, Spring Boot REST APIs, and relational MySQL integration.' },
  { title: 'Java Development', slug: '/courses/java', desc: 'Core Java, OOP, collections, generics, and enterprise patterns.' },
  { title: 'Python Development', slug: '/courses/python', desc: 'Automation scripts, OOP, file pipelines, and REST API clients.' },
  { title: 'AI & Machine Learning', slug: '/courses/machine-learning', desc: 'Data preprocessing, supervised models, evaluation, and notebooks.' },
  { title: 'Web Development', slug: '/courses/web-development', desc: 'Responsive UI engineering with TypeScript, React, and Tailwind CSS.' },
]

export default function HomePage() {
  const { showToast } = useToast()
  const faqSchema = buildFaqSchema(homeFaq)
  const [cms, setCms] = useState<HomepagePayload | null>(null)
  const [announcements, setAnnouncements] = useState<WebsiteAnnouncement[]>([])
  const [cmsLoading, setCmsLoading] = useState(true)

  const [contactForm, setContactForm] = useState({
    clientName: '',
    clientEmail: '',
    companyName: '',
    requirements: '',
  })
  const [contactSubmitting, setContactSubmitting] = useState(false)

  useEffect(() => {
    let mounted = true
    Promise.allSettled([
      homepageCmsApi.getPublicHomepage(),
      trainerManagerApi.listPublicAnnouncements('HOMEPAGE'),
    ])
      .then(([homeRes, annRes]) => {
        if (!mounted) return
        if (homeRes.status === 'fulfilled') setCms(homeRes.value)
        if (annRes.status === 'fulfilled') setAnnouncements(annRes.value)
      })
      .finally(() => {
        if (mounted) setCmsLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactForm.clientName.trim() || !contactForm.clientEmail.trim() || contactForm.requirements.trim().length < 10) {
      showToast('Please complete all required fields', {
        description: 'Name, valid email, and at least 10 characters of requirements are needed.',
        variant: 'warning',
      })
      return
    }
    setContactSubmitting(true)
    try {
      await servicesApi.submitInquiry({
        clientName: contactForm.clientName.trim(),
        clientEmail: contactForm.clientEmail.trim(),
        companyName: contactForm.companyName.trim() || undefined,
        requirements: contactForm.requirements.trim(),
      })
      showToast('Inquiry submitted!', {
        description: 'Our team received your message and will respond shortly.',
        variant: 'success',
      })
      setContactForm({ clientName: '', clientEmail: '', companyName: '', requirements: '' })
    } catch (err: any) {
      showToast('Could not submit inquiry', { description: err.message, variant: 'error' })
    } finally {
      setContactSubmitting(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Mavrista Technologies — Software Engineering, IT Services &amp; Internships</title>
        <meta
          name="description"
          content="Mavrista Technologies delivers custom software development, APIs, and cloud solutions alongside free 1–3 month technical internship programs with verifiable MSME & Startup India certificates."
        />
        <link rel="canonical" href="https://www.mavrista.com/" />
      </Helmet>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* ── HERO SECTION ──────────────────────────────────────── */}
      <section className="relative bg-navy-900 text-white overflow-hidden" aria-labelledby="hero-heading">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '40px 40px',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-teal-600 rounded-full filter blur-3xl opacity-15 -translate-y-1/3 translate-x-1/4"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 lg:pt-36 lg:pb-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 animate-fade-in-up">
            <div className="flex flex-wrap gap-3 mb-7" aria-label="Trust certifications">
              <div className="seal-badge" role="img" aria-label="MSME Registered Organization">
                <Building2 className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                MSME Registered Organization
              </div>
              <div className="seal-badge" role="img" aria-label="Startup India DPIIT Recognized">
                <Rocket className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                Startup India (DPIIT) Recognized
              </div>
            </div>

            <h1 id="hero-heading" className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-5">
              Engineering Digital Products &amp;{' '}
              <span className="text-teal-400">Real-World Tech Talent.</span>
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed mb-8 max-w-2xl">
              Custom software development, APIs, and cloud platforms for growing businesses — paired with free 1, 2, and 3-month technical internships backed by verifiable MSME and Startup India credentials.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 mb-8">
              <Link to="/services">
                <Button variant="primary" size="lg">
                  Explore Services
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/courses">
                <Button variant="outline" size="lg" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white">
                  Explore Training
                </Button>
              </Link>
              <Link to="/apply" className="text-sm font-semibold text-teal-300 hover:text-teal-200 px-3 py-2">
                Apply for Free Internship →
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
              {['Custom Web, Mobile & API Delivery', '25 Internship Courses · 1–3 Months', 'MSME + DPIIT Recognized'].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-500" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Technology Illustration Panel */}
          <div className="lg:col-span-5 animate-fade-in">
            <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-teal-400" />
                  <span className="text-sm font-semibold">Mavrista Unified Platform</span>
                </div>
                <Badge variant="new" className="bg-teal-500/20 text-teal-300 border-teal-500/30">
                  Web + Mobile + API
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { label: 'IT Engineering', detail: 'Web, Mobile, APIs & Cloud' },
                  { label: 'Internship Tracks', detail: '25+ Domains · 1–3 Months' },
                  { label: 'College Portals', detail: 'Cohort & Student Tracking' },
                  { label: 'Verified Credentials', detail: 'Offer Letters & Certificates' },
                ].map((box) => (
                  <div key={box.label} className="rounded-xl bg-navy-950/60 border border-white/10 p-3.5">
                    <p className="font-semibold text-white">{box.label}</p>
                    <p className="text-slate-400 mt-1">{box.detail}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-gradient-to-r from-teal-500/15 to-indigo-500/15 border border-teal-400/20 p-4 text-xs text-slate-200">
                Free student internship applications open — complete your 5-step onboarding profile to lock in your domain.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRAINER-PUBLISHED WEBSITE UPDATES & ANNOUNCEMENTS ─── */}
      {announcements.length > 0 && (
        <section className="bg-teal-50/90 dark:bg-teal-950/40 border-b border-teal-200/70 dark:border-teal-800/60 py-6" aria-label="Latest company and training updates">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Latest Updates &amp; Notices
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="rounded-xl bg-white dark:bg-navy-900 border border-teal-200/60 dark:border-teal-800/60 p-4 shadow-sm flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge variant="info">{ann.category}</Badge>
                      {ann.pinned && <Badge variant="warning">Pinned</Badge>}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ann.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{ann.summary}</p>
                  </div>
                  {ann.ctaUrl && (
                    <Link to={ann.ctaUrl} className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1 pt-1">
                      {ann.ctaLabel || 'Learn more'} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CMS-DRIVEN STATISTICS SECTION ─────────────────────── */}
      {cms?.stats && cms.stats.length > 0 && (
        <section className="bg-white dark:bg-navy-900 border-y border-slate-200 dark:border-slate-800 py-10" aria-label="Published company statistics">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {cms.stats.map((stat) => (
                <div key={stat.id} className="p-2">
                  <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">{stat.valueText}</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{stat.label}</p>
                  {stat.helperText && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stat.helperText}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── COMPANY INTRODUCTION ──────────────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-navy-950" aria-labelledby="intro-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <Badge variant="info" className="mb-3">About Mavrista Technologies</Badge>
            <h2 id="intro-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mb-4">
              Building Software Systems &amp; Career-Ready Engineers
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              Mavrista Technologies is an MSME-registered and Startup India (DPIIT) recognized technology company focused on two interconnected pillars: delivering reliable software solutions for organizations and mentoring university students through structured, project-driven internships.
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              Our objective is straightforward — build maintainable web, mobile, API, and cloud products for clients while giving learners transparent, mentor-reviewed engineering experience without hidden barriers.
            </p>
            <Link to="/about">
              <Button variant="outline" size="md">
                Read Our Story <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: Briefcase, title: 'IT Services Delivery', desc: 'Custom websites, full-stack applications, REST APIs, cloud deployments, and technical support.' },
              { icon: Target, title: 'Structured Internships', desc: '1, 2, and 3-month tracks with weekly deliverables, mentor feedback, and 5-day grace periods.' },
              { icon: Building2, title: 'College Collaborations', desc: 'Centralized institutional cohorts and verifiable student internship documentation.' },
              { icon: Shield, title: 'Verifiable Credentials', desc: 'Unique offer letters, ID cards, and completion certificates backed by official records.' },
            ].map(({ icon: Icon, title, desc }) => (
              <Card key={title}>
                <CardHeader className="pb-2">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-2">
                    <Icon className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-base">{title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES SECTION (CMS-DRIVEN) ─────────────────────── */}
      <section className="py-20 bg-white dark:bg-navy-900 border-y border-slate-200 dark:border-slate-800" aria-labelledby="services-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="new" className="mb-3">IT Services</Badge>
              <h2 id="services-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
                Software &amp; Engineering Services
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
                End-to-end digital product engineering managed dynamically through our services catalog.
              </p>
            </div>
            <Link to="/services" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400">
              View all services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {cmsLoading && !cms ? (
            <LoadingState label="Loading IT services..." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(cms?.services ?? []).slice(0, 6).map((service) => {
                const Icon = getServiceIcon(service.iconName, service.category)
                return (
                  <Card key={service.id} className="flex flex-col card-hover">
                    <CardHeader>
                      <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-2">
                        <Icon className="w-5 h-5" />
                      </div>
                      <CardTitle>{service.title}</CardTitle>
                      <CardDescription>{service.summary}</CardDescription>
                    </CardHeader>
                    <CardFooter className="mt-auto">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400 hover:underline"
                      >
                        Explore More <ArrowRight className="w-4 h-4" />
                      </Link>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── TRAINING SECTION (OLD COURSES & OFFERS + CMS DOMAINS) */}
      <section className="py-20 bg-slate-50 dark:bg-navy-950" aria-labelledby="courses-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <Badge variant="new" className="mb-3">Training &amp; Internships</Badge>
                <h2 id="courses-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
                  Free Internship Programs &amp; Training Tracks
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
                  1, 2, and 3-month hands-on tracks with a 5-day final grace period and MSME + Startup India recognized certificates.
                </p>
              </div>
              <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400 shrink-0">
                View all {COURSES.length} courses <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Core Track Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
              {FEATURED_TRAINING_TRACKS.map((track) => (
                <Link
                  key={track.title}
                  to={track.slug}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4 hover:border-teal-500 transition-colors group"
                >
                  <p className="font-semibold text-sm text-navy-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 flex items-center justify-between">
                    {track.title}
                    <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">{track.desc}</p>
                </Link>
              ))}
            </div>

            {/* Original Course Cards Grid Preserved */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {previewCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── PROGRAM TIMELINE (PRESERVED) ──────────────────────── */}
      <section className="py-20 bg-white dark:bg-navy-900 border-y border-slate-200 dark:border-slate-800" aria-labelledby="timeline-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-14 items-start">
          <div>
            <Badge variant="new" className="mb-4">Program Structure</Badge>
            <h2 id="timeline-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mb-4">
              Structured weeks. Clear milestones. One verified credential.
            </h2>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              Every week has a clear objective, a deliverable, and a rubric — so you always know exactly what is expected.
            </p>
            <div className="flex flex-col gap-3">
              {[
                { icon: Shield, text: 'Graded task rubrics — not subjective scoring' },
                { icon: CheckCircle2, text: 'Mentor feedback within 48 hours of submission' },
                { icon: Star, text: '5-day grace period for final submission — stated policy' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                  <Icon className="w-4 h-4 text-teal-600 flex-shrink-0" aria-hidden="true" />
                  {text}
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Link to="/how-it-works">
                <Button variant="outline" size="md" id="timeline-details-cta">
                  See full details
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>
          <Timeline />
        </div>
      </section>

      {/* ── PROJECT SHOWCASE (CMS-DRIVEN) ─────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-navy-950" aria-labelledby="projects-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="info" className="mb-3">Project Showcase</Badge>
              <h2 id="projects-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
                Featured Engineering Projects
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2">
                Real systems and technical architectures managed via our backend portfolio CMS.
              </p>
            </div>
            <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400">
              All Projects <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(cms?.projects ?? []).map((proj) => (
              <Card key={proj.id} className="flex flex-col card-hover">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                    <Badge variant="neutral">{proj.category}</Badge>
                  </div>
                  <CardTitle>{proj.title}</CardTitle>
                  <CardDescription>{proj.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  {proj.techStack && (
                    <div className="flex flex-wrap gap-1.5">
                      {proj.techStack.split(',').map((t) => (
                        <span key={t.trim()} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-300 text-xs font-mono">
                          {t.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Link to={`/projects/${proj.slug || proj.id}`}>
                    <Button type="button" variant="outline" size="sm">
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── TECHNOLOGIES & WHY CHOOSE US ──────────────────────── */}
      <section className="py-20 bg-white dark:bg-navy-900 border-y border-slate-200 dark:border-slate-800" aria-labelledby="tech-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <Badge variant="new" className="mb-3">Technology Stack</Badge>
              <h2 id="tech-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
                Technologies We Build &amp; Train With
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {TECH_STACK_CATEGORIES.map((cat) => (
                <Card key={cat.name}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{cat.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {cat.items.map((tech) => (
                      <span key={tech} className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-950 text-slate-700 dark:text-slate-300 text-xs font-mono">
                        {tech}
                      </span>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <Badge variant="info" className="mb-3">Why Mavrista</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
                Why Clients &amp; Students Choose Us
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {WHY_CHOOSE_US.map((item) => (
                <Card key={item.title}>
                  <CardHeader className="pb-2">
                    <Award className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-1" />
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CERTIFICATION (PRESERVED) ─────────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-navy-950" aria-labelledby="cert-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <Badge variant="new" className="mb-4">Certification</Badge>
            <h2 id="cert-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mb-4">
              A certificate that&apos;s actually verifiable
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              Certificates are issued by an <strong>MSME Registered &amp; Startup India (DPIIT) Recognized Organization</strong>. Both registrations are verifiable on government portals.
            </p>
            <div className="space-y-3 mb-6">
              {[
                {
                  icon: Building2,
                  title: 'MSME Registered',
                  desc: 'Udyam Registration portal, Ministry of MSME, Govt. of India',
                  link: 'https://udyamregistration.gov.in',
                  linkLabel: 'udyamregistration.gov.in',
                },
                {
                  icon: Rocket,
                  title: 'Startup India (DPIIT) Recognized',
                  desc: 'DPIIT Recognition, Ministry of Commerce, Govt. of India',
                  link: 'https://www.startupindia.gov.in',
                  linkLabel: 'startupindia.gov.in',
                },
              ].map(({ icon: Icon, title, desc, link, linkLabel }) => (
                <div key={title} className="flex gap-3 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-white mb-0.5">{title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                    <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-teal-600 dark:text-teal-400 hover:underline mt-1">
                      {linkLabel} <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/certification">
              <Button variant="outline" size="md" id="cert-learn-more-cta">
                Learn about certification →
              </Button>
            </Link>
          </div>

          <div
            className="bg-white dark:bg-navy-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl aspect-[1.414/1] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden shadow-lg"
            role="img"
            aria-label="Sample Mavrista internship completion certificate preview"
          >
            <div className="absolute inset-4 border border-teal-200 dark:border-teal-800 rounded-xl pointer-events-none" aria-hidden="true" />
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-3">Certificate of Completion</p>
            <p className="text-2xl font-bold text-navy-900 dark:text-white mb-1">Mavrista Technologies</p>
            <p className="text-slate-400 text-xs mb-4">MSME Registered · Startup India (DPIIT) Recognized</p>
            <div className="w-16 h-0.5 bg-teal-400 mb-4" aria-hidden="true" />
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">This certifies that</p>
            <p className="text-xl font-semibold text-navy-900 dark:text-white mb-1">Your Full Name</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              has successfully completed the<br /><strong>Python Development</strong> internship program
            </p>
            <div className="flex gap-8 text-xs text-slate-400">
              <span>Date: DD/MM/YYYY</span>
              <span>ID: MX-XXXXXX</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CMS-DRIVEN CONSENT-BASED TESTIMONIALS ─────────────── */}
      {cms?.testimonials && cms.testimonials.length > 0 && (
        <section className="py-20 bg-white dark:bg-navy-900 border-y border-slate-200 dark:border-slate-800" aria-labelledby="testimonials-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <Badge variant="new" className="mb-3">Verified Feedback</Badge>
              <h2 id="testimonials-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
                What Clients &amp; Students Say
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {cms.testimonials.map((t) => (
                <Card key={t.id} className="flex flex-col">
                  <CardHeader>
                    <Quote className="w-6 h-6 text-teal-500 mb-2" />
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </CardHeader>
                  <CardFooter className="mt-auto">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{t.authorName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t.authorRole}{t.organization ? ` · ${t.organization}` : ''}
                      </p>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ PREVIEW (PRESERVED) ───────────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-navy-950" aria-labelledby="faq-heading">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge variant="new" className="mb-3">Common Questions</Badge>
            <h2 id="faq-heading" className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              Honest answers about the program, certificates, and what you actually get.
            </p>
          </div>
          <Accordion items={homeFaq} />
          <div className="text-center mt-8">
            <Link to="/faq">
              <Button variant="outline" size="md" id="faq-see-all-cta">
                See all {FAQ_ITEMS.length} questions →
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA + INTEGRATED CONTACT SECTION ────────────── */}
      <section className="py-20 bg-navy-900 text-white" aria-labelledby="cta-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="new" className="bg-teal-900 text-teal-300 border-teal-700">
              Start With Mavrista
            </Badge>
            <h2 id="cta-heading" className="text-3xl sm:text-4xl font-bold leading-tight">
              Launch Your Software Project or Start Your Internship Today
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Whether you need custom engineering for your business or a hands-on 1–3 month technical internship, our platform connects you directly to the right team.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/services">
                <Button variant="primary" size="md">Start a Project</Button>
              </Link>
              <Link to="/courses">
                <Button variant="outline" size="md" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white">
                  Explore Training
                </Button>
              </Link>
              <Link to="/apply">
                <Button variant="secondary" size="md">Apply Now</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-white dark:bg-navy-950 text-slate-900 dark:text-slate-100 p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold mb-1">Quick Contact &amp; Project Inquiry</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
                Directly connected to our backend inquiry management system.
              </p>
              <form onSubmit={handleContactSubmit} className="space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <Input
                    id="home-name"
                    label="Name *"
                    value={contactForm.clientName}
                    onChange={(e) => setContactForm((p) => ({ ...p, clientName: e.target.value }))}
                    required
                  />
                  <Input
                    id="home-email"
                    type="email"
                    label="Email *"
                    value={contactForm.clientEmail}
                    onChange={(e) => setContactForm((p) => ({ ...p, clientEmail: e.target.value }))}
                    required
                  />
                </div>
                <Input
                  id="home-company"
                  label="Company / College"
                  value={contactForm.companyName}
                  onChange={(e) => setContactForm((p) => ({ ...p, companyName: e.target.value }))}
                />
                <Textarea
                  id="home-req"
                  label="Message / Requirements *"
                  rows={3}
                  value={contactForm.requirements}
                  onChange={(e) => setContactForm((p) => ({ ...p, requirements: e.target.value }))}
                  required
                />
                <Button type="submit" disabled={contactSubmitting} className="w-full">
                  <Send className="w-4 h-4" />
                  {contactSubmitting ? 'Submitting...' : 'Submit Inquiry'}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
