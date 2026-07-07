"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function HeroButtons() {
  return (
    <div className="flex flex-wrap gap-4 mb-10">
      <a href="https://forms.gle/4buSD8scSn65SjnG9" target="_blank" rel="noopener noreferrer">
        <span
          id="hero-apply-cta"
          className="inline-flex items-center gap-2 px-6 py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-base font-semibold transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
        >
          Apply for free
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </span>
      </a>
      <Link href="/courses">
        <span
          id="hero-browse-cta"
          className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/30 text-white rounded-xl text-base font-semibold transition-all backdrop-blur-sm"
        >
          Browse courses
        </span>
      </Link>
    </div>
  );
}
