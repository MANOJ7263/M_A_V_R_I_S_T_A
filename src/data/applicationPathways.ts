import type { ApplicationPathway } from '@/services/applicationCenterApi'

export interface PathwayInfo {
  slug: 'student-internship' | 'experienced-jobs' | 'international'
  pathwayCode: ApplicationPathway
  badge: string
  title: string
  shortDescription: string
  fullIntro: string
  eligibility: string[]
  benefits: string[]
  requirements: string[]
  workflowNote: string
}

export const APPLICATION_PATHWAYS: PathwayInfo[] = [
  {
    slug: 'student-internship',
    pathwayCode: 'STUDENT_INTERNSHIP',
    badge: 'Pathway 01 · Free Track Options',
    title: 'Student / Fresher Internship',
    shortDescription:
      'Structured 1, 2, or 3-month technical internship tracks for UG/PG students and fresh graduates with weekly tasks and mentor reviews.',
    fullIntro:
      'Designed for university students and recent graduates seeking practical software engineering tasks, GitHub-backed reviews, and verifiable MSME & DPIIT completion credentials.',
    eligibility: [
      'Currently enrolled UG/PG students (B.Tech, BCA, B.Sc, MCA, M.Tech) or recent graduates',
      'Basic familiarity with at least one programming language or web stack',
      'Ability to commit 8–12 hours weekly across your chosen 1–3 month track',
    ],
    benefits: [
      'Zero application fee on standard remote internship tracks',
      'Weekly practical project deliverables and rubric-based mentor feedback',
      '5-day submission grace period and capstone project on 3-month track',
      'Verifiable offer letter and completion certificate upon passing criteria',
    ],
    requirements: [
      'Updated Resume (PDF)',
      'Active email account verified via your Mavrista login',
      'GitHub and LinkedIn profile URLs',
      'Personal laptop with reliable internet connection',
    ],
    workflowNote: '6-step structured application with draft save, duplicate protection, and real-time tracking.',
  },
  {
    slug: 'experienced-jobs',
    pathwayCode: 'EXPERIENCED_JOB',
    badge: 'Pathway 02 · Engineering & Mentorship',
    title: 'Experienced Candidate / Jobs',
    shortDescription:
      'Full-time, contract, and technical reviewer roles for practicing developers in Full Stack Java, React, Python, Cloud, and AI.',
    fullIntro:
      'For experienced engineers, UI architects, and technical mentors ready to build production client software, lead architecture reviews, and guide engineering cohorts.',
    eligibility: [
      '1+ years of hands-on production software delivery or technical mentoring experience',
      'Demonstrated ownership of web, backend API, mobile, database, or cloud systems',
      'Strong code-review, testing, and clear written documentation skills',
    ],
    benefits: [
      'Work across real client IT delivery engagements and internal product engineering',
      'Remote-first collaboration with transparent engineering processes',
      'Opportunity to mentor and review technical internship cohorts',
    ],
    requirements: [
      'Current Resume (PDF)',
      'Target engineering role, notice period, and experience summary',
      'Public portfolio, GitHub, or architecture work samples',
    ],
    workflowNote: 'Reviewed directly by HR and Technical Leadership with status tracking via your account.',
  },
  {
    slug: 'international',
    pathwayCode: 'INTERNATIONAL',
    badge: 'Pathway 03 · Global Remote Track',
    title: 'International Applicant',
    shortDescription:
      'Remote technical internships, cross-border engineering fellowships, and global contributor applications across timezones.',
    fullIntro:
      'Open to international students and global remote developers collaborating asynchronously across timezones with structured documentation and remote deliverable evaluations.',
    eligibility: [
      'Students or engineers residing outside India seeking remote engineering experience',
      'Proficiency in English written documentation and asynchronous collaboration',
      'Overlap availability or clean async handoff discipline in UTC/local timezone',
    ],
    benefits: [
      '100% remote asynchronous deliverable workflow suited to global university calendars',
      'Standardized rubric evaluation and verifiable digital documentation',
      'Cross-border collaboration on modern full-stack, Java, Python, and AI stacks',
    ],
    requirements: [
      'Resume (PDF) and optional supporting academic/work authorization document',
      'Country & timezone specification',
      'Verified account email and GitHub/LinkedIn links',
    ],
    workflowNote: 'Timezone-friendly async review pipeline with authenticated application ID tracking.',
  },
]

export function getPathwayBySlug(slug?: string): PathwayInfo | undefined {
  return APPLICATION_PATHWAYS.find((p) => p.slug === slug)
}
