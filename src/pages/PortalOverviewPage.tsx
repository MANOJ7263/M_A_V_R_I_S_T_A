import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ShieldCheck, ArrowRight, Layers, UserCheck, Briefcase, SlidersHorizontal } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

export default function PortalOverviewPage() {
  const { user, isStaff, hasRole, hasPermission } = useAuth()

  return (
    <>
      <Helmet>
        <title>Management Portal | Mavrista</title>
      </Helmet>

      <DashboardShell
        title={`Welcome, ${user?.firstName ?? 'User'}`}
        subtitle="Centralized Mavrista role-based management portal"
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-xs font-semibold uppercase tracking-wider">RBAC Session Active</span>
              </div>
              <CardTitle>Your Roles & Permissions</CardTitle>
              <CardDescription>
                Access is enforced by backend Spring Security authorities and audited across all endpoints.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Assigned Roles
                </p>
                <div className="flex flex-wrap gap-2">
                  {user?.roles.map((role) => (
                    <Badge key={role} variant="info">
                      {role.replace('ROLE_', '').replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Granted Permissions
                </p>
                {user?.permissions && user.permissions.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {user.permissions.map((perm) => (
                      <Badge key={perm} variant="neutral">
                        {perm}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Standard student account access (profile, internship application, tasks, and certificates).
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                <Layers className="w-5 h-5" />
                <span className="text-xs font-semibold uppercase tracking-wider">Foundation Status</span>
              </div>
              <CardTitle>Next Actions</CardTitle>
              <CardDescription>
                The RBAC, refresh-token, and design-system foundation is active.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {hasRole('ROLE_SUPER_ADMIN') && (
                <Link to="/portal/admin" className="block">
                  <Button variant="primary" className="w-full justify-between">
                    <span className="inline-flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      Admin Control, Bugs &amp; Trainers
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
              {(hasRole('ROLE_TRAINER') || hasRole('ROLE_SUPER_ADMIN')) && (
                <Link to="/portal/trainer" className="block">
                  <Button variant="outline" className="w-full justify-between">
                    <span className="inline-flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      Trainer Manager Hub &amp; Direct Mail
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
              {(hasPermission('DOMAIN_MANAGE') || hasPermission('BATCH_MANAGE')) && (
                <Link to="/portal/internships" className="block">
                  <Button variant="outline" className="w-full justify-between">
                    <span className="inline-flex items-center gap-2">
                      <Layers className="w-4 h-4" />
                      Training Programs &amp; Batches
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
              {hasPermission('SERVICE_MANAGE') && (
                <>
                  <Link to="/portal/services" className="block">
                    <Button variant="primary" className="w-full justify-between">
                      <span className="inline-flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        IT Services & Inquiries
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/portal/cms" className="block">
                    <Button variant="outline" className="w-full justify-between">
                      <span className="inline-flex items-center gap-2">
                        <SlidersHorizontal className="w-4 h-4" />
                        Homepage CMS
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </>
              )}
              {!isStaff && (
                <Link to={user?.profileCompleted ? '/student' : '/complete-profile'} className="block">
                  <Button variant="primary" className="w-full justify-between">
                    <span className="inline-flex items-center gap-2">
                      <UserCheck className="w-4 h-4" />
                      {user?.profileCompleted ? 'Open Student Dashboard' : 'Complete Internship Profile'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
              <Link to="/courses" className="block">
                <Button variant="outline" className="w-full justify-between">
                  Browse Internship Tracks
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </DashboardShell>
    </>
  )
}
