import Link from "next/link";
import { Building2, Rocket, Award, Mail, ExternalLink } from "lucide-react";
import { MavrrixLogo } from "@/components/ui/MavrrixLogo";

const FOOTER_LINKS = {
  Programs: [
    { href: "/courses", label: "All Courses" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/certification", label: "Certification Info" },
    { href: "/apply", label: "Apply Free" },
  ],
  Company: [
    { href: "/about", label: "About Mavrrix" },
    { href: "/faq", label: "FAQ" },
    { href: "/blog", label: "Blog" },
    { href: "/verify", label: "Verify Certificate" },
    { href: "mailto:mavrrixtechnologies@gmail.com", label: "Hire from us" },
  ],
  Legal: [
    { href: "/terms", label: "Terms of service" },
    { href: "/refund-policy", label: "Refund policy" },
    { href: "/terms#internship-terms", label: "Internship terms" },
    { href: "/terms#privacy", label: "Privacy policy" },
  ],
};

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-white" aria-label="Site footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main footer content */}
        <div className="py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link
              href="/"
              className="flex items-center mb-5 group"
              aria-label="Mavrrix Technologies — Home"
            >
              <MavrrixLogo height={32} light />
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Free 30-day internship programs for undergraduate students across all
              streams. Real tasks, real mentors, verifiable certificates.
            </p>

            {/* Trust badges */}
            <div className="flex flex-col gap-2.5">
              <div
                className="seal-badge w-fit"
                role="img"
                aria-label="MSME Registered Organization seal"
              >
                <Building2 className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                <span>MSME Registered Organization</span>
                {/* TODO: Insert MSME Udyam Registration Number (format: UDYAM-XX-XX-XXXXXXX) */}
              </div>
              <div
                className="seal-badge w-fit"
                role="img"
                aria-label="Startup India DPIIT Recognized seal"
              >
                <Rocket className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                <span>Startup India (DPIIT) Recognized</span>
                {/* TODO: Insert DPIIT Recognition Number once issued */}
              </div>
              {/* ISO Coming Soon — muted/inactive slot */}
              <div
                className="seal-badge w-fit opacity-40"
                role="img"
                aria-label="ISO 9001:2015 certification — coming soon, not yet obtained"
              >
                <Award className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span className="text-slate-400">ISO 9001:2015 — Coming Soon</span>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500 leading-relaxed">
              Certificates are issued by an MSME Registered &amp; Startup India
              (DPIIT) Recognized Organization. Not affiliated with or endorsed by AICTE.
            </p>
          </div>

          {/* Links columns */}
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h2 className="text-xs font-semibold text-white mb-4 uppercase tracking-wider">
                {heading}
              </h2>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-slate-400 hover:text-teal-400 text-sm transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="py-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-xs text-center sm:text-left">
            © {currentYear} Mavrrix Technologies. All rights reserved.
            {" "}
            {/* TODO: Insert MSME Reg: UDYAM-XX-XX-XXXXXXX · DPIIT: [number] */}
          </p>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <a
                href="mailto:mavrrixtechnologies@gmail.com"
                className="hover:text-teal-400 transition-colors"
              >
                mavrrixtechnologies@gmail.com
              </a>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              {/* TODO: Add LinkedIn, Instagram, Twitter links once social profiles are created */}
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-teal-400 transition-colors flex items-center gap-1"
                aria-label="Mavrrix on LinkedIn (opens in new tab)"
              >
                LinkedIn
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <span className="text-xs text-slate-600">Made with care in India 🇮🇳</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
