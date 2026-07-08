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
      "Build a solid conceptual foundation through curated study material and a graded quiz to assess your baseline understanding. No prior experience required.",
    tasks: [
      "Access and read domain fundamentals module (3–4 hrs)",
      "Complete foundational quiz (min. 60% score)",
      "Join Q&A channels and introduce yourself to the mentors",
    ],
    color: "teal",
  },
  {
    week: "Week 2",
    title: "Hands-On Task 1",
    description:
      "Apply what you learned by building your first domain-specific task milestone. Each task milestone has a detailed brief and clear mentor guidelines.",
    tasks: [
      "Review task milestone 1 instructions (released Monday 9 AM)",
      "Document and build your solution",
      "Submit your work via the Google Form or email by Sunday 11:59 PM",
      "Receive mentor feedback and evaluation report in 48 hours",
    ],
    color: "teal",
  },
  {
    week: "Week 3",
    title: "Hands-On Task 2",
    description:
      "A more intermediate task milestone that builds on your Week 2 output. You will encounter real-world scenarios designed to test practical application.",
    tasks: [
      "Review task milestone 2 instructions (released Monday 9 AM)",
      "Implement requirements with increased scope and complexity",
      "Document trade-offs and code implementation decisions",
      "Submit via Google Form or email for grading",
    ],
    color: "amber",
  },
  {
    week: "Week 4",
    title: "Hands-On Task 3",
    description:
      "Complete your final weekly task milestone. Review your accumulated skills, optimize your outputs, and prepare for final validation.",
    tasks: [
      "Review task milestone 3 instructions (released Monday 9 AM)",
      "Build your final task solution and structure key features",
      "Submit by your final day (3-day grace window available)",
      "Receive final grading and course completion status",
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
            +3
          </div>
        </div>
        <div className="flex-1 pt-1.5">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Grace Period
            </span>
          </div>
          <h3 className="text-base font-semibold text-slate-700 mb-1">
            3-Day Late Submission Window
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            This is a stated policy — not a special exception. If you need up to 3 additional days after the final day of your program to submit your final works, the option is available to all students with no grade penalty.
          </p>
        </div>
      </li>
    </ol>
  );
}
