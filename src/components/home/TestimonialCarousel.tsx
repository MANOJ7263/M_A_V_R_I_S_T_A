import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

interface Testimonial {
  name: string;
  course: string;
  quote: string;
  rating: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Priya S.",
    course: "Python Development",
    quote:
      "The task structure was exactly what I needed — clear briefs, graded rubrics, and real mentor feedback within two days. I finally have a portfolio project I'm proud to show.",
    rating: 5,
  },
  {
    name: "Arjun K.",
    course: "Machine Learning",
    quote:
      "The MSME seal is actually verifiable — my internship coordinator confirmed it when I showed them the portal. Having that credibility on my resume made a real difference.",
    rating: 4,
  },
  {
    name: "Meera R.",
    course: "Data Science",
    quote:
      "The 5-day grace period for the final project was clearly stated before I enrolled — not buried in fine print. That transparency made me trust the program from day one.",
    rating: 5,
  },
  {
    name: "Rahul T.",
    course: "Web Development",
    quote:
      "Week by week milestones kept me on track even during my exams. The mentor reviewed my code and gave actionable comments — not just 'good job'. Genuinely useful.",
    rating: 4,
  },
  {
    name: "Sneha M.",
    course: "Cybersecurity",
    quote:
      "I was skeptical about a free internship actually delivering value, but the curriculum was thorough and the certificate turned out to be exactly what my college required for the internship credit.",
    rating: 5,
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < rating ? "text-amber-400 fill-amber-400" : "text-slate-200"
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function TestimonialCarousel() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const total = TESTIMONIALS.length;

  const advance = () => setCurrent((c) => (c + 1) % total);
  const prev = () => setCurrent((c) => (c - 1 + total) % total);
  const next = () => setCurrent((c) => (c + 1) % total);

  useEffect(() => {
    if (paused) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(advance, 4000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, total]);

  // For desktop: show a window of 3 cards centred on `current`
  const visibleIndices = [
    (current - 1 + total) % total,
    current,
    (current + 1) % total,
  ];

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Desktop: show 3 cards in a sliding window */}
      <div className="hidden md:grid md:grid-cols-3 gap-5">
        {visibleIndices.map((idx, pos) => (
          <div
            key={TESTIMONIALS[idx].name}
            className={`bg-white border-2 rounded-2xl p-6 shadow-sm transition-all duration-300 ${
              pos === 1
                ? "border-teal-300 shadow-teal-100 scale-105"
                : "border-slate-200"
            }`}
          >
            <StarRating rating={TESTIMONIALS[idx].rating} />
            <p className="mt-4 text-sm text-slate-600 leading-relaxed italic">&ldquo;{TESTIMONIALS[idx].quote}&rdquo;</p>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-sm font-semibold text-slate-800">{TESTIMONIALS[idx].name}</p>
              <p className="text-xs text-teal-600 mt-0.5">{TESTIMONIALS[idx].course}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile: single card carousel */}
      <div className="md:hidden">
        <div className="bg-white border-2 border-teal-300 rounded-2xl p-6 shadow-sm shadow-teal-100">
          <StarRating rating={TESTIMONIALS[current].rating} />
          <p className="mt-4 text-sm text-slate-600 leading-relaxed italic">
            &ldquo;{TESTIMONIALS[current].quote}&rdquo;
          </p>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-800">{TESTIMONIALS[current].name}</p>
            <p className="text-xs text-teal-600 mt-0.5">{TESTIMONIALS[current].course}</p>
          </div>
        </div>
      </div>

      {/* Dot navigation + arrows */}
      <div className="flex items-center justify-center gap-4 mt-6">
        <button
          onClick={prev}
          className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:border-teal-300 transition-colors"
          aria-label="Previous testimonial"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex gap-2" role="tablist" aria-label="Testimonial navigation">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === current}
              aria-label={`Testimonial ${i + 1}`}
              onClick={() => setCurrent(i)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                i === current ? "bg-teal-500 w-5" : "bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
        <button
          onClick={next}
          className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:border-teal-300 transition-colors"
          aria-label="Next testimonial"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
