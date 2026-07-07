"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { FaqItem } from "@/data/faq";

interface AccordionProps {
  items: FaqItem[];
  className?: string;
}

export function Accordion({ items, className }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className={cn("divide-y divide-slate-200", className)} role="list">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const id = `faq-item-${index}`;
        const panelId = `faq-panel-${index}`;

        return (
          <div key={index} role="listitem">
            <button
              id={id}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(index)}
              className="w-full flex items-start justify-between gap-4 py-5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 rounded-sm"
            >
              <span className="text-base font-semibold text-slate-800 group-hover:text-teal-700 transition-colors leading-snug">
                {item.question}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5 transition-transform duration-200",
                  isOpen && "rotate-180 text-teal-600"
                )}
              />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={id}
              className={cn(
                "overflow-hidden transition-all duration-300 ease-in-out",
                isOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
              )}
            >
              <p className="pb-5 text-slate-600 leading-relaxed text-sm">
                {item.answer}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
