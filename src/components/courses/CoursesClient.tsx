import { useState, useId } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { CourseCard } from "@/components/ui/CourseCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { Course, FILTER_TABS, FilterTab } from "@/data/courses";
import { DOMAIN_ROADMAPS, type DomainRoadmap } from "@/data/domainRoadmaps";

interface CoursesClientProps {
  courses: Course[];
  filterTabs: typeof FILTER_TABS;
}

export function CoursesClient({ courses, filterTabs }: CoursesClientProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const statusId = useId();

  const selectedDomain: DomainRoadmap | null = selectedDomainId
    ? DOMAIN_ROADMAPS.find((d) => d.id === selectedDomainId) ?? null
    : null;

  const filtered = selectedDomain
    ? courses.filter((c) =>
        selectedDomain.slugFilter
          ? selectedDomain.slugFilter(c.slug)
          : selectedDomain.categories.includes(c.category)
      )
    : activeTab === "All"
      ? courses
      : courses.filter((c) => c.category === activeTab);

  const availableCount = courses.filter((c) => c.status === "available").length;
  const comingSoonCount = courses.filter((c) => c.status === "coming-soon").length;

  // Count per tab for the muted badge
  const countForTab = (tab: FilterTab) =>
    tab === "All"
      ? courses.length
      : courses.filter((c) => c.category === tab).length;

  return (
    <>
      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Internship Tracks
          </Badge>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Choose your internship domain
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            {availableCount} internship tracks open with full content and active mentors.
            All programs are free to join.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Step 1: Choose Learning Domain Roadmap First */}
          <div className="mb-10 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-600 flex items-center gap-1.5">
                  <Compass className="w-4 h-4" /> Step 1 — Choose Your Domain Roadmap First
                </p>
                <h2 className="text-xl font-bold text-navy-900 mt-1">
                  Pick your target field to follow its structured 5-task learning path
                </h2>
              </div>
              {selectedDomain && (
                <button
                  type="button"
                  onClick={() => setSelectedDomainId(null)}
                  className="text-xs font-semibold text-teal-600 hover:underline cursor-pointer"
                >
                  Show all domains
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DOMAIN_ROADMAPS.map((domain) => {
                const isSelected = selectedDomainId === domain.id;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => {
                      setSelectedDomainId(isSelected ? null : domain.id);
                      setActiveTab("All");
                    }}
                    className={cn(
                      "text-left p-4 rounded-xl border transition-all cursor-pointer",
                      isSelected
                        ? "border-teal-600 bg-teal-50/70 shadow-sm ring-1 ring-teal-500"
                        : "border-slate-200 bg-slate-50/50 hover:border-teal-400 hover:bg-white"
                    )}
                  >
                    <p className="text-sm font-bold text-navy-900">{domain.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{domain.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {selectedDomain && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {selectedDomain.title} — 5-Task Roadmap Sequence
                </p>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
                  {selectedDomain.steps.map((s, idx) => (
                    <div key={s.step} className="p-3 rounded-xl bg-navy-900 text-white space-y-1 relative">
                      <span className="text-[10px] font-mono uppercase text-teal-300 font-bold">
                        {s.step}
                      </span>
                      <p className="text-xs font-bold leading-snug">{s.title}</p>
                      <p className="text-[11px] text-slate-300 leading-snug">{s.detail}</p>
                      {idx < 4 && (
                        <ArrowRight className="hidden md:block w-3.5 h-3.5 text-teal-400 absolute -right-2 top-1/2 -translate-y-1/2 z-10" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Filter bar */}
          <div
            className="flex flex-wrap gap-2 mb-6"
            role="group"
            aria-label="Filter courses by category"
          >
            {filterTabs.map((tab) => {
              const count = countForTab(tab.value);
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150",
                    isActive
                      ? "bg-teal-600 text-white border-teal-600"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  )}
                  aria-pressed={isActive}
                  id={`filter-${tab.value.toLowerCase().replace(/[\s/&,]+/g, "-")}`}
                >
                  {tab.label}
                  <span
                    className={cn(
                      "text-xs px-1.5 py-0.5 rounded-full",
                      isActive
                        ? "bg-teal-500/40 text-teal-100"
                        : "bg-slate-100 text-slate-400"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Status summary */}
          <div
            className="flex flex-wrap gap-3 mb-6 text-sm text-slate-500"
            id={statusId}
            aria-live="polite"
            aria-atomic="true"
          >
            <span>
              Showing {filtered.length} of {courses.length} tracks
            </span>
            <span aria-hidden="true">·</span>
            <Badge variant="available">{availableCount} Available now</Badge>
          </div>

          {/* Course grid */}
          {filtered.length > 0 ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              aria-label={`Courses: ${filtered.length} results`}
            >
              {filtered.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400">
              <p className="text-lg font-medium mb-1">No courses in this category yet</p>
              <p className="text-sm">Try selecting &quot;All&quot; to see all available tracks.</p>
            </div>
          )}

          {/* Content integrity notice */}
          <div className="mt-12 bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600 max-w-2xl">
            <p className="font-semibold text-slate-800 mb-1">
              Every track is mentor-led and curriculum-backed
            </p>
            <p>
              We only open a track when its full task curriculum and at least one qualified mentor
              is confirmed. Free enrollment means zero financial risk — you join, complete the tasks,
              and the certificate fee only comes after value has been delivered.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
