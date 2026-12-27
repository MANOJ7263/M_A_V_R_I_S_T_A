import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import type { RoleName } from '@/types/auth'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireProfileComplete?: boolean
  allowedRoles?: (RoleName | string)[]
  requiredPermissions?: string[]
}

export function ProtectedRoute({
  children,
  requireProfileComplete = true,
  allowedRoles,
  requiredPermissions,
}: ProtectedRouteProps) {
  const { user, loading, hasRole, hasPermission, isStaff } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-950">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && allowedRoles.length > 0 && !hasRole(...allowedRoles)) {
    return <Navigate to="/portal" replace />
  }

  if (requiredPermissions && requiredPermissions.length > 0 && !hasPermission(...requiredPermissions)) {
    return <Navigate to="/portal" replace />
  }

  // Only students without staff roles go through mandatory student internship profile onboarding
  if (!isStaff && requireProfileComplete && !user.profileCompleted && location.pathname !== '/complete-profile') {
    return <Navigate to="/complete-profile" replace />
  }

  if (user.profileCompleted && location.pathname === '/complete-profile') {
    return <Navigate to="/apply" replace />
  }

  return <>{children}</>
}
