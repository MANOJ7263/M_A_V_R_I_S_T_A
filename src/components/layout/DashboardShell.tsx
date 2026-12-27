import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Briefcase,
  Layers,
  Users,
  Building2,
  FolderKanban,
  CreditCard,
  Award,
  Bell,
  BarChart3,
  ShieldCheck,
  ShieldAlert,
  Menu,
  X,
  LogOut,
  Home,
  SlidersHorizontal,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  to: string
  icon: React.ComponentType<{ className?: string }>
  visible: boolean
}

export function DashboardShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  const { user, logout, hasRole, hasPermission } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems: NavItem[] = [
    {
      label: 'Portal Overview',
      to: '/portal',
      icon: LayoutDashboard,
      visible: true,
    },
    {
      label: 'Admin Control & Bugs',
      to: '/portal/admin',
      icon: ShieldAlert,
      visible: hasRole('ROLE_SUPER_ADMIN'),
    },
    {
      label: 'Trainer Manager Hub',
      to: '/portal/trainer',
      icon: Briefcase,
      visible: hasRole('ROLE_TRAINER') || hasRole('ROLE_SUPER_ADMIN'),
    },
    {
      label: 'Student Dashboard',
      to: '/student',
      icon: LayoutDashboard,
      visible: hasRole('ROLE_STUDENT'),
    },
    {
      label: 'My Application',
      to: '/apply',
      icon: Users,
      visible: hasRole('ROLE_STUDENT'),
    },
    {
      label: 'Track Applications',
      to: '/applications/track',
      icon: FolderKanban,
      visible: hasRole('ROLE_STUDENT'),
    },
    {
      label: 'IT Services & Inquiries',
      to: '/portal/services',
      icon: Briefcase,
      visible: hasPermission('SERVICE_MANAGE'),
    },
    {
      label: 'Homepage CMS',
      to: '/portal/cms',
      icon: SlidersHorizontal,
      visible: hasPermission('SERVICE_MANAGE'),
    },
    {
      label: 'Domains & Batches',
      to: '/portal/internships',
      icon: Layers,
      visible: hasPermission('DOMAIN_MANAGE') || hasPermission('BATCH_MANAGE'),
    },
    {
      label: 'Applications & Onboarding',
      to: '/portal/applications',
      icon: Users,
      visible: hasPermission('APPLICATION_REVIEW'),
    },
    {
      label: 'Students & Profiles',
      to: '/portal/students',
      icon: Users,
      visible: hasPermission('APPLICATION_REVIEW') || hasPermission('USER_MANAGE'),
    },
    {
      label: 'Colleges Portal',
      to: '/portal/colleges',
      icon: Building2,
      visible: hasPermission('COLLEGE_MANAGE') || hasRole('ROLE_COLLEGE_ADMIN'),
    },
    {
      label: 'Projects & Tasks',
      to: '/portal/projects',
      icon: FolderKanban,
      visible: hasPermission('PROJECT_MANAGE') || hasPermission('TASK_REVIEW'),
    },
    {
      label: 'Payments & Invoices',
      to: '/portal/payments',
      icon: CreditCard,
      visible: hasPermission('PAYMENT_MANAGE') || hasRole('ROLE_STUDENT'),
    },
    {
      label: 'Documents & Certificates',
      to: '/portal/documents',
      icon: Award,
      visible: hasPermission('DOCUMENT_ISSUE') || hasRole('ROLE_STUDENT'),
    },
    {
      label: 'Notifications',
      to: '/portal/notifications',
      icon: Bell,
      visible: true,
    },
    {
      label: 'Reports & Analytics',
      to: '/portal/analytics',
      icon: BarChart3,
      visible: hasPermission('ANALYTICS_VIEW'),
    },
    {
      label: 'RBAC & Audit Logs',
      to: '/portal/security',
      icon: ShieldCheck,
      visible: hasPermission('USER_MANAGE') || hasPermission('AUDIT_VIEW'),
    },
    {
      label: 'Account & Security',
      to: '/portal/account',
      icon: ShieldCheck,
      visible: true,
    },
  ].filter((item) => item.visible)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 flex pt-20">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-68 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4 justify-between">
        <div className="space-y-1">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Management Portal
          </p>
          {navItems.map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  active
                    ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-navy-950">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
            <p className="text-[10px] font-mono text-teal-600 dark:text-teal-400 mt-1 truncate">
              {user?.roles?.map((r) => r.replace('ROLE_', '')).join(', ')}
            </p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <Home className="w-4 h-4" />
            Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-navy-900/80 backdrop-blur-sm px-4 sm:px-8 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 cursor-pointer"
              aria-label="Toggle portal menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {actions}
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = location.pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium',
                    active
                      ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                      : 'text-slate-600 dark:text-slate-300'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        )}

        <div className="p-4 sm:p-8 flex-1">{children}</div>
      </div>
    </div>
  )
}
