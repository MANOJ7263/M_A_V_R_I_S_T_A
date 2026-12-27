import { apiRequest } from './apiClient'
import type { PageResponse, UserSession } from '@/types/auth'

export interface SessionSummary {
  id: string
  ipAddress?: string | null
  userAgent?: string | null
  rememberMe: boolean
  createdAt: string
  lastUsedAt?: string | null
  expiresAt: string
  current: boolean
}

export interface LoginHistoryItem {
  id: string
  userId?: string | null
  emailAttempted: string
  success: boolean
  failureReason?: string | null
  ipAddress?: string | null
  userAgent?: string | null
  createdAt: string
}

export interface AccountOverview {
  profile: UserSession
  activeSessions: SessionSummary[]
  loginHistory: LoginHistoryItem[]
}

export interface AdminUserItem {
  id: string
  email: string
  firstName: string
  lastName: string
  mobileNumber?: string | null
  active: boolean
  emailVerified: boolean
  lockedUntil?: string | null
  deletionRequestedAt?: string | null
  deletionReason?: string | null
  roles: string[]
  permissions: string[]
  createdAt: string
}

export interface RolePermissionSummary {
  name: string
  permissions: string[]
}

export interface AuditLogItem {
  id: string
  actorEmail: string
  actorRoles: string
  action: string
  entityType: string
  entityId?: string | null
  details?: string | null
  ipAddress?: string | null
  createdAt: string
}

export const accountSecurityApi = {
  // Self-service account management
  getOverview: () => apiRequest<AccountOverview>('/account/overview'),

  updateProfile: (payload: { firstName: string; lastName: string; mobileNumber?: string }) =>
    apiRequest<UserSession>('/account/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updatePassword: (payload: { currentPassword: string; newPassword: string; confirmPassword: string }) =>
    apiRequest<{ message: string }>('/account/password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  revokeSession: (sessionId: string) =>
    apiRequest<{ message: string }>(`/account/sessions/${sessionId}`, { method: 'DELETE' }),

  revokeOtherSessions: () =>
    apiRequest<{ message: string }>('/account/sessions/revoke-others', { method: 'POST' }),

  requestDeletion: (payload: { currentPassword: string; reason?: string }) =>
    apiRequest<UserSession>('/account/deletion-request', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin security & user management
  listUsers: (params: { search?: string; role?: string; page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params.search?.trim()) qs.set('search', params.search.trim())
    if (params.role && params.role !== 'ALL') qs.set('role', params.role)
    qs.set('page', String(params.page ?? 0))
    qs.set('size', String(params.size ?? 50))
    return apiRequest<PageResponse<AdminUserItem>>(`/admin/security/users?${qs.toString()}`)
  },

  listRoles: () => apiRequest<RolePermissionSummary[]>('/admin/security/roles'),

  createUser: (payload: {
    email: string
    firstName: string
    lastName: string
    mobileNumber?: string
    password: string
    roleNames: string[]
  }) =>
    apiRequest<AdminUserItem>('/admin/security/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateUserRoles: (userId: string, roleNames: string[]) =>
    apiRequest<AdminUserItem>(`/admin/security/users/${userId}/roles`, {
      method: 'PATCH',
      body: JSON.stringify({ roleNames }),
    }),

  updateUserStatus: (
    userId: string,
    payload: { active: boolean; unlockAccount?: boolean; verifyEmail?: boolean }
  ) =>
    apiRequest<AdminUserItem>(`/admin/security/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  processDeletion: (userId: string) =>
    apiRequest<AdminUserItem>(`/admin/security/users/${userId}/process-deletion`, {
      method: 'POST',
    }),

  listAuditLogs: (search?: string) => {
    const qs = new URLSearchParams()
    if (search?.trim()) qs.set('search', search.trim())
    qs.set('size', '50')
    return apiRequest<PageResponse<AuditLogItem>>(`/admin/security/audit-logs?${qs.toString()}`)
  },

  listLoginHistory: () =>
    apiRequest<PageResponse<LoginHistoryItem>>('/admin/security/login-history?size=50'),
}
