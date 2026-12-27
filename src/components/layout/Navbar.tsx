import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ArrowRight, User, LogOut, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

interface DropdownItem {
  href: string
  label: string
  description?: string
}

const IT_SERVICES_DROPDOWN: DropdownItem[] = [
  { href: '/services', label: 'All IT Services', description: 'Explore full software delivery catalog' },
  { href: '/services?category=Website+Development', label: 'Website Development' },
  { href: '/services?category=Web+Application+Development', label: 'Web Application Development' },
  { href: '/services?category=Mobile+Application+Development', label: 'Mobile Application Development' },
  { href: '/services?category=Enterprise+Software+Development', label: 'Enterprise Software Development' },
  { href: '/services?category=API+Development', label: 'API Development' },
  { href: '/services?category=Database+Design', label: 'Database Design' },
  { href: '/services?category=Cloud+Solutions', label: 'Cloud Solutions' },
  { href: '/services?category=Deployment+and+Maintenance', label: 'Deployment & Maintenance' },
  { href: '/services?category=Technical+Support', label: 'Technical Support' },
]

const TRAINING_DROPDOWN: DropdownItem[] = [
  { href: '/internships', label: 'Internship Program Overview', description: '9-stage journey, domains, batches & FAQs' },
  { href: '/programs', label: 'Training Programs (Live Batches)', description: '10 technical domains with modules & cohorts' },
  { href: '/courses', label: 'All Free Internship Courses', description: '25+ self-paced internship tracks (1–3 months)' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/certification', label: 'Certification Info' },
  { href: '/final-year-projects', label: 'Major or Minor Projects' },
]

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<'services' | 'training' | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const { user, logout, isStaff } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = location.pathname
  const navRef = useRef<HTMLElement>(null)

  useIsomorphicLayoutEffect(() => {
    setScrolled(window.scrollY > 16)
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
    setOpenDropdown(null)
  }, [pathname, location.search])

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const linkClass = (active: boolean) =>
    cn(
      'px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
      scrolled
        ? active
          ? 'text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-300'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10'
        : active
        ? 'text-teal-300 bg-white/10'
        : 'text-white/85 hover:text-white hover:bg-white/10'
    )

  const portalTarget = user?.roles?.includes('ROLE_SUPER_ADMIN')
    ? '/portal/admin'
    : user?.roles?.includes('ROLE_TRAINER')
      ? '/portal/trainer'
      : isStaff
        ? '/portal'
        : '/student'

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-200',
        scrolled
          ? 'bg-white/95 dark:bg-navy-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm'
          : 'bg-navy-950/35 backdrop-blur-sm'
      )}
    >
      <nav
        ref={navRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link to="/" className="flex items-center shrink-0" aria-label="Mavrista Technologies — Home">
          <img
            src={scrolled ? '/logo-mavrista-transparent.png' : '/logo-mavrista-light.png'}
            alt="Mavrista Technologies"
            width={200}
            height={60}
            className="h-14 w-auto object-contain transition-all duration-300 dark:hidden"
          />
          <img
            src="/logo-mavrista-light.png"
            alt="Mavrista Technologies"
            width={200}
            height={60}
            className="h-14 w-auto object-contain hidden dark:block"
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden xl:flex items-center gap-0.5" role="menubar">
          <Link to="/" role="menuitem" className={linkClass(isActive('/'))}>
            Home
          </Link>
          <Link to="/about" role="menuitem" className={linkClass(isActive('/about'))}>
            About
          </Link>

          {/* IT Services Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('services')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown((p) => (p === 'services' ? null : 'services'))}
              aria-expanded={openDropdown === 'services'}
              className={cn(linkClass(isActive('/services')), 'inline-flex items-center gap-1 cursor-pointer')}
            >
              IT Services
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {openDropdown === 'services' && (
              <div className="absolute left-0 top-full pt-2 w-68 z-50">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 shadow-xl p-2 space-y-0.5">
                  {IT_SERVICES_DROPDOWN.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="block px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                      <span className="font-medium block">{item.label}</span>
                      {item.description && (
                        <span className="text-xs text-slate-400">{item.description}</span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Training Programs Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('training')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown((p) => (p === 'training' ? null : 'training'))}
              aria-expanded={openDropdown === 'training'}
              className={cn(
                linkClass(isActive('/courses') || isActive('/how-it-works') || isActive('/certification')),
                'inline-flex items-center gap-1 cursor-pointer'
              )}
            >
              Training Programs
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {openDropdown === 'training' && (
              <div className="absolute left-0 top-full pt-2 w-68 z-50">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 shadow-xl p-2 space-y-0.5">
                  {TRAINING_DROPDOWN.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="block px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                      <span className="font-medium block">{item.label}</span>
                      {item.description && (
                        <span className="text-xs text-slate-400">{item.description}</span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link to="/projects" role="menuitem" className={linkClass(isActive('/projects'))}>
            Projects
          </Link>
          <Link to="/career" role="menuitem" className={linkClass(isActive('/career'))}>
            Career
          </Link>
          <Link to="/contact" role="menuitem" className={linkClass(isActive('/contact'))}>
            Contact
          </Link>
          {user && (
            <Link to={portalTarget} role="menuitem" className={linkClass(isActive('/portal') || isActive('/student'))}>
              {isStaff ? 'Portal' : 'Dashboard'}
            </Link>
          )}
        </div>

        {/* Desktop CTA */}
        <div className="hidden xl:flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={portalTarget}
                className={cn(
                  'text-sm font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors',
                  scrolled
                    ? 'text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    : 'text-white bg-white/10 border-white/20 hover:bg-white/20'
                )}
              >
                <User className="w-4 h-4" />
                {user.firstName}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer',
                  scrolled
                    ? 'text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                    : 'text-white/85 hover:text-rose-200 hover:bg-white/10'
                )}
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className={cn(
                  'px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors',
                  scrolled
                    ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                    : 'text-white hover:bg-white/10'
                )}
              >
                Login
              </Link>
              <Link to="/applications">
                <span
                  id="nav-apply-cta"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white shadow-sm hover:shadow-md transition-all cursor-pointer"
                  role="button"
                >
                  Apply Now
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile / Tablet controls */}
        <div className="xl:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              'p-2 rounded-lg transition-colors cursor-pointer',
              scrolled
                ? 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10'
                : 'text-white hover:bg-white/10'
            )}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          'xl:hidden overflow-hidden transition-all duration-300 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800',
          isOpen ? 'max-h-[40rem] opacity-100 overflow-y-auto' : 'max-h-0 opacity-0'
        )}
        aria-hidden={!isOpen}
      >
        <div className="px-4 pt-2 pb-5 space-y-1">
          {[
            { href: '/', label: 'Home' },
            { href: '/about', label: 'About' },
            { href: '/services', label: 'IT Services' },
            { href: '/courses', label: 'Training & Internships' },
            { href: '/how-it-works', label: 'How It Works' },
            { href: '/certification', label: 'Certification' },
            { href: '/final-year-projects', label: 'Major / Minor Projects' },
            { href: '/projects', label: 'Project Showcase' },
            { href: '/career', label: 'Career' },
            { href: '/contact', label: 'Contact' },
          ].map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                to={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'block px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                )}
              >
                {link.label}
              </Link>
            )
          })}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            {user ? (
              <div className="space-y-2">
                <Link
                  to={portalTarget}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-navy-950 rounded-lg"
                >
                  <User className="w-4 h-4 text-teal-600" />
                  {user.firstName} ({isStaff ? 'Open Portal' : 'Dashboard'})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Link
                  to="/login"
                  className="block text-center w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-semibold"
                >
                  Login
                </Link>
                <Link to="/applications" className="block">
                  <span
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-semibold cursor-pointer"
                    id="mobile-apply-cta"
                  >
                    Apply Now
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
