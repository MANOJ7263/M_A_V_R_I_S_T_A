import { Star } from "lucide-react";

interface TestimonialCardProps {
  name: string;
  college: string;
  course: string;
  quote: string;
  rating?: number;
}

function StarRating({ rating = 5 }: { rating?: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < rating ? "fill-amber-400 text-amber-400" : "text-slate-200"
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function TestimonialCard({
  name,
  college,
  course,
  quote,
  rating = 5,
}: TestimonialCardProps) {
  return (
    <figure className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4 card-hover">
      <StarRating rating={rating} />
      <blockquote className="text-slate-700 text-sm leading-relaxed flex-1">
        &ldquo;{quote}&rdquo;
      </blockquote>
      <figcaption className="flex items-center gap-3 pt-2 border-t border-slate-100">
        {/* Avatar placeholder */}
        <div
          className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
          aria-hidden="true"
        >
          {name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-semibold text-navy-900">{name}</p>
          <p className="text-xs text-slate-400">
            {college} &middot; {course}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
