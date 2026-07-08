import { Link } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  ArrowRight,
  Code2,
  BarChart3,
  BarChart2,
  BarChart,
  Brain,
  Server,
  Layers,
  Shield,
  Cloud,
  TrendingUp,
  Smartphone,
  Database,
  Zap,
  Sparkles,
  MessageSquare,
  Bot,
  Eye,
  Globe,
  Monitor,
  Wand2,
  PieChart,
  Pen,
  FileText,
  Megaphone,
  TestTube2,
  Coffee,
  Cpu,
} from "lucide-react";
import { Course } from "@/data/courses";
import { Badge } from "./Badge";
import { cn } from "@/lib/utils";

// Map every icon string used in courses.ts to its Lucide component
// Falls back to Code2 for any unknown string
const ICON_MAP: Record<string, React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>> = {
  Code2,
  BarChart3,
  BarChart2,
  BarChart,
  Brain,
  Server,
  Layers,
  Shield,
  Cloud,
  TrendingUp,
  Smartphone,
  Database,
  Zap,
  Sparkles,
  MessageSquare,
  Bot,
  Eye,
  Globe,
  Monitor,
  Wand2,
  PieChart,
  Pen,
  FileText,
  Megaphone,
  // lucide-react exposes TestTube2 not TestTube
  TestTube: TestTube2,
  TestTube2,
  Coffee,
  Cpu,
  // BotMessageSquare may not exist in all versions — fall through to Bot
  BotMessageSquare: Bot,
};

interface CourseCardProps {
  course: Course;
  className?: string;
}

export function CourseCard({ course, className }: CourseCardProps) {
  const Icon = ICON_MAP[course.icon] ?? Code2;
  const isAvailable = course.status === "available";

  return (
    <div
      className={cn(
        "relative flex flex-col bg-white border border-slate-200 rounded-2xl p-5 card-hover",
        !isAvailable && "opacity-80",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div
          className={cn(
            "p-2.5 rounded-xl",
            isAvailable ? "bg-teal-50" : "bg-slate-100"
          )}
        >
          <Icon
            className={cn(
              "w-5 h-5",
              isAvailable ? "text-teal-600" : "text-slate-400"
            )}
            aria-hidden={true}
          />
        </div>
        <Badge variant={isAvailable ? "available" : "coming-soon"}>
          {isAvailable ? "Available Now" : "Coming Soon"}
        </Badge>
      </div>

      {/* Category pill */}
      <p className="text-xs font-medium text-slate-400 mb-1.5 font-mono tracking-wide">
        {course.category}
      </p>

      {/* Title & description */}
      <h3 className="text-base font-semibold text-navy-900 mb-1.5 leading-snug">
        {course.title}
      </h3>
      <p className="text-sm text-slate-500 leading-relaxed mb-4 flex-1">
        {course.description}
      </p>

      {/* Meta info */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 mb-4">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          30 days (4 weeks)
        </span>
        <span className="flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          3-day grace period
        </span>
      </div>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {course.skills.slice(0, 3).map((skill) => (
          <span
            key={skill}
            className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-xs font-mono"
          >
            {skill}
          </span>
        ))}
        {course.skills.length > 3 && (
          <span className="px-2 py-0.5 bg-slate-100 text-slate-400 rounded-md text-xs">
            +{course.skills.length - 3} more
          </span>
        )}
      </div>

      {/* CTA */}
      {isAvailable ? (
        <Link
          to={`/courses/${course.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors group"
          aria-label={`View details for ${course.title}`}
        >
          View details
          <ArrowRight
            className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : (
        <span className="text-sm text-slate-400 font-medium">
          Notify me when available →
        </span>
      )}
    </div>
  );
}
