"use client";

import { useState, useEffect, useLayoutEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/certification", label: "Certification" },
  { href: "/final-year-projects", label: "Final Year Projects" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
];

// SSR-safe layout effect: runs synchronously after DOM mutations on client, falls back to useEffect on server
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  // Default to false (transparent) for SSR; corrected synchronously before first paint via useIsomorphicLayoutEffect
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  // Runs synchronously after mount, before browser paint — eliminates the false-transparent flash
  useIsomorphicLayoutEffect(() => {
    setScrolled(window.scrollY > 16);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    // Sync once immediately in case scroll happened between layout effect and effect attachment
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        // transition-shadow only — NOT transition-all or transition-[background].
        // Animating background-color/opacity is what causes the mid-scroll ghost/fade artifact.
        "fixed inset-x-0 top-0 z-50 transition-shadow duration-200",
        scrolled
          ? // Fully opaque bg-white — no backdrop-blur, no /95 opacity fraction.
            // backdrop-filter causes GPU repaint flicker during scroll on most browsers.
            "bg-white border-b border-slate-200 shadow-sm"
          : "bg-transparent"
      )}
    >
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center"
          aria-label="Mavrrix Technologies — Home"
        >
          <Image
            src="/logo-3d-tagline-transparent.png"
            alt="Mavrrix Technologies"
            width={160}
            height={48}
            className={cn(
              "h-11 w-auto object-contain transition-all duration-200",
              !scrolled && "brightness-0 invert"
            )}
            priority
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1" role="menubar">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                role="menuitem"
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors",
                  scrolled
                    ? active
                      ? "text-teal-600 bg-teal-50"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    : active
                    ? "text-teal-300 bg-white/10"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <a href="https://forms.gle/4buSD8scSn65SjnG9" target="_blank" rel="noopener noreferrer">
            <span
              id="nav-apply-cta"
              className={cn(
                "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all",
                "bg-teal-600 hover:bg-teal-700 text-white shadow-sm hover:shadow-md"
              )}
              role="button"
            >
              Apply Free
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          id="mobile-menu-toggle"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "md:hidden p-2 rounded-lg transition-colors",
            scrolled
              ? "text-slate-700 hover:bg-slate-100"
              : "text-white hover:bg-white/10"
          )}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300 bg-white border-b border-slate-200",
          isOpen ? "max-h-[32rem] opacity-100" : "max-h-0 opacity-0"
        )}
        aria-hidden={!isOpen}
      >
        <div className="px-4 pt-2 pb-5 space-y-1">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "text-teal-600 bg-teal-50"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-2">
            <a href="https://forms.gle/4buSD8scSn65SjnG9" target="_blank" rel="noopener noreferrer" className="block">
              <span
                className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-semibold transition-colors"
                id="mobile-apply-cta"
              >
                Apply Free
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
