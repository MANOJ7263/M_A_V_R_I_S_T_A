import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Award,
  Bell,
  Briefcase,
  CheckSquare,
  ChevronDown,
  FileCheck2,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { studentPortalApi } from '@/services/studentPortalApi'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

interface StudentLayoutProps {
  title: string
  subtitle?: string
  children: React.ReactNode
}

export function StudentLayout({ title, subtitle, children }: StudentLayoutProps) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [studentCode, setStudentCode] = useState<string | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    studentPortalApi
      .getDashboard()
      .then((d) => {
        setStudentCode(d.studentCode ?? null)
        setUnreadCount(d.unreadNotifications ?? 0)
      })
      .catch(() => {})
  }, [location.pathname])

  const navItems = [
    { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
    { label: 'My Profile', to: '/student/profile', icon: User },
    { label: 'My Internship', to: '/student/internship', icon: Briefcase },
    { label: 'My Projects', to: '/student/projects', icon: FolderKanban },
    { label: 'My Tasks', to: '/student/tasks', icon: CheckSquare },
    { label: 'Submissions', to: '/student/submissions', icon: FileCheck2 },
    { label: 'Feedback', to: '/student/feedback', icon: MessageSquare },
    { label: 'Documents', to: '/student/documents', icon: Award },
    { label: 'Notifications', to: '/student/notifications', icon: Bell, badge: unreadCount },
    { label: 'Support', to: '/student/support', icon: HelpCircle },
  ]

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 flex pt-20">
      {/* Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4 justify-between">
        <div className="space-y-1">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Student Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon
            const active =
              location.pathname === item.to ||
              (item.to !== '/student' && location.pathname.startsWith(item.to + '/'))
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  active
                    ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-teal-600 text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <Link
            to="/portal/account"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Account &amp; Security
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation */}
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-navy-900/85 backdrop-blur-sm px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              aria-label="Toggle student menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                  {title}
                </h1>
                {studentCode && (
                  <Badge variant="info" className="font-mono">
                    ID: {studentCode}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Welcome back, {user?.firstName} {user?.lastName}
                {subtitle ? ` · ${subtitle}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 relative">
            <Link
              to="/student/notifications"
              className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-white/5"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            <ThemeToggle />

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <span className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-[11px] font-bold">
                  {(user?.firstName?.[0] ?? 'S').toUpperCase()}
                </span>
                <span className="hidden sm:inline">{user?.firstName}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {profileMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-50 text-xs"
                  onMouseLeave={() => setProfileMenuOpen(false)}
                >
                  <Link
                    to="/student/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    My Profile
                  </Link>
                  <Link
                    to="/portal/account"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    Account &amp; Security
                  </Link>
                  <Link
                    to="/applications/track"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    Track Applications
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3.5 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-3 grid grid-cols-2 gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = location.pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium',
                    active ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300' : 'text-slate-600 dark:text-slate-300'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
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
