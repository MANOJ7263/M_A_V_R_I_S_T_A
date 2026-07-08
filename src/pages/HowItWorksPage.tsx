import { Helmet } from 'react-helmet-async'
import { Timeline } from '@/components/ui/Timeline'
import { Badge } from '@/components/ui/Badge'
import { DisclaimerBox } from '@/components/ui/DisclaimerBox'
import {
  Calendar,
  Clock,
  MessageCircle,
  FileCheck,
  Upload,
  Users,
} from 'lucide-react'

export default function HowItWorksPage() {
  return (
    <>
      <Helmet>
        <title>How It Works — Internship Program Structure | Mavrrix</title>
        <meta
          name="description"
          content="Understand the Mavrrix internship structure: foundations, hands-on tasks, and program durations. Available in 1-month, 2-month, and 3-month tracks. Plus a 3-day grace period for all students."
        />
        <link rel="canonical" href="https://www.mavrrix.com/how-it-works" />
      </Helmet>

      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Program Structure
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            How the internship program works
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            Structured weekly milestones. A clear path for every deliverable.
            Available in 1, 2, and 3-month tracks. No ambiguity about what success looks like.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid lg:grid-cols-2 gap-14 font-body">
            {/* Timeline */}
            <div>
              <h2 className="text-2xl font-bold text-navy-900 mb-6">
                Program Breakdown (1-Month Internship)
              </h2>
              <p className="text-sm text-slate-600 mb-8">
                The timeline below outlines the flow for our standard 1-month program. The structure adapts for longer tracks:
              </p>
              
              <Timeline />

              {/* 2 & 3 Month Internships info block */}
              <div className="mt-12 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-navy-900 mb-4">
                  Multi-Month Internships (2 & 3 Months)
                </h3>
                <div className="space-y-4 text-sm text-slate-600">
                  <div className="border-l-4 border-teal-500 pl-4">
                    <p className="font-semibold text-slate-800">2-Month Internship</p>
                    <p className="mt-1">
                      Students will complete a deep-dive syllabus consisting of <strong>6 tasks</strong> across the double-duration program.
                    </p>
                  </div>
                  <div className="border-l-4 border-amber-500 pl-4">
                    <p className="font-semibold text-slate-800">3-Month Internship</p>
                    <p className="mt-1">
                      Students will complete <strong>6 tasks</strong> during the first 2 months of the program. The final 3rd month is dedicated entirely to building and submitting a comprehensive <strong>Capstone Project</strong> with direct mentor assistance.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar info */}
            <div className="space-y-6">
              {/* Policies */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-navy-900 mb-5">
                  Program Policies
                </h2>
                <div className="space-y-4">
                  {[
                    {
                      icon: Clock,
                      title: 'Cohort Schedule',
                      desc: 'New cohorts open monthly. Each cohort has limited seats to maintain mentorship quality.',
                    },
                    {
                      icon: Calendar,
                      title: 'Task Release',
                      desc: 'Hands-on task briefs are released every Monday at 9:00 AM IST. Submission deadline is Sunday 11:59 PM.',
                    },
                    {
                      icon: MessageCircle,
                      title: 'Mentor Access',
                      desc: 'Domain mentors review submitted tasks within 48 hours. Questions are also accepted asynchronously — responses within 48 hours on business days.',
                    },
                    {
                      icon: FileCheck,
                      title: 'Grading Rubric',
                      desc: "Every task has a published rubric with point weightings. You'll know exactly how you're being evaluated before you submit.",
                    },
                    {
                      icon: Upload,
                      title: 'Submission Form',
                      desc: 'Submissions are submitted via Google Form or email. This ensures traceable, timestamped records for verification.',
                    },
                    {
                      icon: Users,
                      title: 'Mentor Review',
                      desc: 'Weekly tasks and code submissions are inspected and graded directly by our core domain experts.',
                    },
                  ].map(({ icon: Icon, title, desc }) => (
                    <div key={title} className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-teal-600" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800 mb-0.5">{title}</p>
                        <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grace period — explicit policy */}
              <DisclaimerBox variant="info" title="3-Day Grace Period — Stated Policy">
                All students are entitled to a 3-day grace window after the final day of their program to submit their
                internship tasks. This is not a special exception — it is a written policy available
                to every enrolled student, with no grade penalty. Late submissions are evaluated
                on the same rubric as on-time submissions.
              </DisclaimerBox>

              {/* What happens after */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-navy-900 mb-3">
                  After the program ends
                </h2>
                <ol className="space-y-3 text-sm text-slate-600 list-decimal list-inside">
                  <li>Mentor finalizes overall assessment and task grades.</li>
                  <li>Once you pay the fee of your requirements, that certificate will be shared with you via email (look your mail often including the spam folder).</li>
                  <li>Hard-copy certificate is dispatched within 5 business days (premium tiers only).</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
