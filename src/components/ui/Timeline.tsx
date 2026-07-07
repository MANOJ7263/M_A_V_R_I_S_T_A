import { cn } from "@/lib/utils";

interface TimelineStep {
  week: string;
  title: string;
  description: string;
  tasks: string[];
  color?: "teal" | "amber" | "navy" | "slate";
}

const PROGRAM_STEPS: TimelineStep[] = [
  {
    week: "Week 1",
    title: "Foundations & Theory",
    description:
      "Build a solid conceptual foundation through curated reading material, video walkthroughs, and a graded quiz. No prior experience required — only genuine curiosity.",
    tasks: [
      "Read domain fundamentals module (3–4 hrs)",
      "Complete foundational quiz (min. 60% to proceed)",
      "Join cohort Slack channel and introduce yourself",
    ],
    color: "teal",
  },
  {
    week: "Week 2",
    title: "Hands-On Task 1",
    description:
      "Apply what you learned by building your first domain-specific mini project. Each task has a clear brief, a grading rubric, and mentor office hours every Wednesday.",
    tasks: [
      "Read task brief (released Monday 9 AM)",
      "Build and document your solution",
      "Submit via student dashboard by Sunday 11:59 PM",
      "Receive mentor feedback within 48 hours",
    ],
    color: "teal",
  },
  {
    week: "Week 3",
    title: "Hands-On Task 2",
    description:
      "A more complex task that builds directly on Week 2's output. You'll face real decision-making scenarios that go beyond textbook exercises.",
    tasks: [
      "Read advanced task brief (released Monday 9 AM)",
      "Implement with increased scope and complexity",
      "Document trade-offs and decisions made",
      "Submit and receive graded rubric feedback",
    ],
    color: "amber",
  },
  {
    week: "Week 4",
    title: "Final Project + Peer Review",
    description:
      "Submit your capstone project — a self-defined problem statement solved using all skills from the program. Includes structured peer review with your cohort batch.",
    tasks: [
      "Define your problem statement (Day 22)",
      "Build final project with documentation",
      "Submit by your final day (5-day grace window available)",
      "Complete peer review of 2 cohort projects",
    ],
    color: "navy",
  },
];

interface TimelineProps {
  className?: string;
}

export function Timeline({ className }: TimelineProps) {
  return (
    <ol className={cn("relative space-y-0", className)} aria-label="Program timeline">
      {PROGRAM_STEPS.map((step, index) => {
        const isLast = index === PROGRAM_STEPS.length - 1;
        return (
          <li key={step.week} className="relative flex gap-6 pb-10 last:pb-0">
            {/* Connector line */}
            {!isLast && (
              <div
                className="absolute left-[19px] top-12 bottom-0 w-0.5 bg-gradient-to-b from-teal-300 to-slate-200"
                aria-hidden="true"
              />
            )}

            {/* Step number circle */}
            <div className="flex-shrink-0 z-10">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2",
                  index < 2
                    ? "bg-teal-600 border-teal-600 text-white"
                    : index === 2
                    ? "bg-amber-500 border-amber-500 text-white"
                    : "bg-navy-900 border-navy-900 text-white"
                )}
                aria-hidden="true"
              >
                {index + 1}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 pt-1.5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {step.week}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-navy-900 mb-1.5">
                {step.title}
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-3">
                {step.description}
              </p>
              <ul className="space-y-1.5" aria-label={`${step.week} tasks`}>
                {step.tasks.map((task, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                    <span
                      className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5"
                      aria-hidden="true"
                    />
                    {task}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}

      {/* Grace period callout */}
      <li className="flex gap-6">
        <div className="flex-shrink-0">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500"
            aria-hidden="true"
          >
            +5
          </div>
        </div>
        <div className="flex-1 pt-1.5">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Grace Period
            </span>
          </div>
          <h3 className="text-base font-semibold text-slate-700 mb-1">
            5-Day Late Submission Window
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            This is a stated policy — not a special exception. If you need up to 5 additional days after the final day of your program to submit your final project, it is available to all students. Late submissions are evaluated on the same rubric with no grade penalty.
          </p>
        </div>
      </li>
    </ol>
  );
}
