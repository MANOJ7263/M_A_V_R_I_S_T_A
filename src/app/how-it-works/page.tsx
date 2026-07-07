import type { Metadata } from "next";
import { Timeline } from "@/components/ui/Timeline";
import { Badge } from "@/components/ui/Badge";
import { DisclaimerBox } from "@/components/ui/DisclaimerBox";
import {
  Calendar,
  Clock,
  MessageCircle,
  FileCheck,
  Upload,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "How It Works — Internship Program Structure",
  description:
    "Understand the Mavrrix internship structure: foundations, hands-on tasks, and a final project with peer review. Available in 1-month, 2-month, and 3-month tracks. Plus a 5-day grace period for all students.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Program Structure
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            How the internship program works
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            Structured weekly milestones. A clear rubric for every deliverable.
            Available in 1, 2, and 3-month tracks. No ambiguity about what success looks like.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid lg:grid-cols-2 gap-14">
            {/* Timeline */}
            <div>
              <h2 className="text-2xl font-bold text-navy-900 mb-8">
                Program breakdown
              </h2>
              <Timeline />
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
                      title: "Cohort Schedule",
                      desc: "New cohorts open monthly. Each cohort has limited seats to maintain mentorship quality.",
                    },
                    {
                      icon: Calendar,
                      title: "Task Release",
                      desc: "Hands-on task briefs are released every Monday at 9:00 AM IST. Submission deadline is Sunday 11:59 PM.",
                    },
                    {
                      icon: MessageCircle,
                      // TODO: Confirm 48-hour mentor feedback SLA operationally before publishing
                      // If response time can't be guaranteed, change to "within 2-3 business days"
                      title: "Mentor Access",
                      desc: "Domain mentors review submitted tasks within 48 hours. Questions are also accepted asynchronously — responses within 48 hours on business days.",
                    },
                    {
                      icon: FileCheck,
                      title: "Grading Rubric",
                      desc: "Every task has a published rubric with point weightings. You'll know exactly how you're being evaluated before you submit.",
                    },
                    {
                      icon: Upload,
                      title: "Submission Portal",
                      desc: "Submissions go through your student dashboard — not email. This ensures traceable, timestamped records for certificate verification.",
                    },
                    {
                      icon: Users,
                      title: "Peer Review",
                      desc: "Week 4 final projects include structured peer review within your cohort. You review 2 peer projects; your project is reviewed by 2 peers + one mentor.",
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
              <DisclaimerBox variant="info" title="5-Day Grace Period — Stated Policy">
                All students are entitled to a 5-day grace window after the final day of their program to submit their
                final project. This is not a special exception — it is a written policy available
                to every enrolled student, with no grade penalty. Late submissions are evaluated
                on the same rubric as on-time submissions.
              </DisclaimerBox>

              {/* What happens after */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-navy-900 mb-3">
                  After the program ends
                </h2>
                {/* TODO: Audit mentor grading turnaround time SLA post-program completion */}
                <ol className="space-y-3 text-sm text-slate-600 list-decimal list-inside">
                  <li>Peer review is completed (within the 5-day grace window after your final day).</li>
                  <li>Mentor finalizes overall assessment and task grades.</li>
                  <li>You receive a completion notification inside your student dashboard.</li>
                  <li>Certificate tier options and pricing are disclosed inside the dashboard — not on the public site.</li>
                  <li>Digital certificate issued within 48–72 hours of payment confirmation.</li>
                  <li>Hard-copy dispatched within 5 business days of digital issuance (premium tiers only).</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
