"use client";

import { useState, useId } from "react";
import { CourseCard } from "@/components/ui/CourseCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { Course, FILTER_TABS, FilterTab } from "@/data/courses";

interface CoursesClientProps {
  courses: Course[];
  filterTabs: typeof FILTER_TABS;
}

export function CoursesClient({ courses, filterTabs }: CoursesClientProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const statusId = useId();

  const filtered =
    activeTab === "All"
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
            {availableCount} domains open with full content and active mentors.{" "}
            {comingSoonCount} more are in preparation — listed only when content and
            mentors are fully ready.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
            <Badge variant="coming-soon">{comingSoonCount} Coming soon</Badge>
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
              Why are some domains &quot;Coming Soon&quot;?
            </p>
            <p>
              We only list a domain when its full 4-week task curriculum and at least one
              qualified mentor is confirmed. Advertising a domain before content exists is a
              credibility risk we won&apos;t take — a certificate program with thin content does a
              disservice to students who pay for it.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
