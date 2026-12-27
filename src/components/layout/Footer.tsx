import { Link } from 'react-router-dom'
import { Building2, Rocket, Mail, ExternalLink } from 'lucide-react'

const FOOTER_LINKS = {
  'Quick Links': [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Mavrista' },
    { href: '/projects', label: 'Projects' },
    { href: '/career', label: 'Career' },
    { href: '/contact', label: 'Contact' },
    { href: '/faq', label: 'FAQ' },
  ],
  'IT Services': [
    { href: '/services', label: 'All IT Services' },
    { href: '/services/website-development', label: 'Website Development' },
    { href: '/services/web-application-development', label: 'Web Application Development' },
    { href: '/services/mobile-application-development', label: 'Mobile Application Development' },
    { href: '/services/enterprise-software-development', label: 'Enterprise Software' },
    { href: '/services/api-development', label: 'API Development' },
    { href: '/services/cloud-solutions', label: 'Cloud Solutions' },
  ],
  'Training & Legal': [
    { href: '/internships', label: 'Internship Program' },
    { href: '/programs', label: 'Training Programs' },
    { href: '/courses', label: 'Internship Courses' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/certification', label: 'Certification Info' },
    { href: '/final-year-projects', label: 'Major or Minor Projects' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms & Conditions' },
    { href: '/refund-policy', label: 'Refund Policy' },
  ],
}

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-navy-950 text-white" aria-label="Site footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center mb-5" aria-label="Mavrista Technologies — Home">
              <img
                src="/logo-mavrista-light.png"
                alt="Mavrista Technologies"
                width={200}
                height={60}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Software engineering studio and structured 1, 2, and 3-month technical internship platform. Real projects, practical mentorship, and verifiable credentials.
            </p>

            <div className="flex flex-col gap-2.5">
              <div className="seal-badge w-fit" role="img" aria-label="MSME Registered Organization seal">
                <Building2 className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                <span>MSME Registered Organization</span>
              </div>
              <div className="seal-badge w-fit" role="img" aria-label="Startup India DPIIT Recognized seal">
                <Rocket className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                <span>Startup India (DPIIT) Recognized</span>
              </div>
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h2 className="text-xs font-semibold text-white mb-4 uppercase tracking-wider">{heading}</h2>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={`${heading}-${link.href}`}>
                    <Link to={link.href} className="text-slate-400 hover:text-teal-400 text-sm transition-colors">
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
            © {currentYear} Mavrista Technologies. All rights reserved.
          </p>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <a href="mailto:mavristatechnologies@gmail.com" className="hover:text-teal-400 transition-colors">
                mavristatechnologies@gmail.com
              </a>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <a
                href="https://www.linkedin.com/company/mavrista-technologies"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-teal-400 transition-colors inline-flex items-center gap-1"
              >
                LinkedIn
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
