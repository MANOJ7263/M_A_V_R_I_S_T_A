import { apiRequest } from '@/services/apiClient'
import type { PageResponse } from '@/types/auth'

export interface SlowEndpointSample {
  method: string
  path: string
  status: number
  durationMs: number
  timestamp: string
}

export interface SystemHealth {
  databaseStatus: string
  totalUsers: number
  uptimeSeconds: number
  usedMemoryMb: number
  maxMemoryMb: number
  availableProcessors: number
  activeThreads: number
  dbPoolActive: number
  dbPoolIdle: number
  dbPoolTotal: number
  totalApiRequests: number
  serverErrors5xx: number
  clientErrors4xx: number
  avgLatencyMs: number
  p95LatencyMs: number
  openErrorCount: number
  criticalErrorCount: number
  investigatingErrorCount: number
  slowOrFailedRequests: SlowEndpointSample[]
}

export interface AppErrorLog {
  id: string
  source: string
  severity: string
  status: string
  endpoint: string
  httpMethod?: string | null
  httpStatus?: number | null
  exceptionType?: string | null
  message: string
  stackTrace?: string | null
  userEmail?: string | null
  occurrenceCount: number
  resolutionNote?: string | null
  resolvedBy?: string | null
  firstSeenAt: string
  lastSeenAt: string
  resolvedAt?: string | null
}

export interface TrainerSummary {
  id: string
  staffUsername?: string | null
  email: string
  firstName: string
  lastName: string
  active: boolean
  staticAccount: boolean
  roles: string[]
  createdAt: string
}

export interface TrainerOverview {
  totalStudents: number
  activeBatches: number
  pendingApplications: number
  totalTasks: number
  pendingSubmissions: number
  approvedSubmissions: number
  averageCompletionPercent: number
  publishedAnnouncements: number
  directMailsSent: number
}

export interface StudentPerformance {
  profileId: string
  userId: string
  studentCode?: string | null
  fullName: string
  email: string
  internshipDomain?: string | null
  batchId?: string | null
  batchCode?: string | null
  batchName?: string | null
  applicationStatus?: string | null
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  completionPercent: number
  totalSubmissions: number
  approvedSubmissions: number
  averageScore: number
}

export interface WebsiteAnnouncement {
  id: string
  title: string
  summary: string
  content?: string | null
  category: string
  audience: string
  ctaLabel?: string | null
  ctaUrl?: string | null
  pinned: boolean
  active: boolean
  publishedBy?: string | null
  createdAt: string
  updatedAt: string
}

export interface DirectMailLog {
  id: string
  targetType: string
  batchCode?: string | null
  recipientEmail: string
  recipientName?: string | null
  subject: string
  body: string
  deliveryStatus: string
  sentBy?: string | null
  sentAt: string
}

export const platformAdminApi = {
  // Admin Platform Health & Error/Bug Monitor
  getHealth: () => apiRequest<SystemHealth>('/admin/platform/health'),

  listErrors: (params?: { status?: string; severity?: string; source?: string; search?: string; page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params?.status) qs.set('status', params.status)
    if (params?.severity) qs.set('severity', params.severity)
    if (params?.source) qs.set('source', params.source)
    if (params?.search) qs.set('search', params.search)
    if (params?.page !== undefined) qs.set('page', String(params.page))
    if (params?.size !== undefined) qs.set('size', String(params.size))
    return apiRequest<PageResponse<AppErrorLog>>(`/admin/platform/errors?${qs.toString()}`)
  },

  updateErrorStatus: (id: string, status: string, resolutionNote?: string) =>
    apiRequest<AppErrorLog>(`/admin/platform/errors/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, resolutionNote }),
    }),

  clearResolvedErrors: () =>
    apiRequest<{ message: string }>('/admin/platform/errors/resolved', { method: 'DELETE' }),

  // Admin Trainer Authorization Management
  listTrainers: () => apiRequest<TrainerSummary[]>('/admin/platform/trainers'),

  createTrainer: (payload: { username: string; displayName: string; password: string }) =>
    apiRequest<TrainerSummary>('/admin/platform/trainers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleTrainerStatus: (id: string, active: boolean) =>
    apiRequest<TrainerSummary>(`/admin/platform/trainers/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    }),

  resetTrainerPassword: (id: string, password: string) =>
    apiRequest<TrainerSummary>(`/admin/platform/trainers/${id}/password`, {
      method: 'PATCH',
      body: JSON.stringify({ password }),
    }),

  removeTrainer: (id: string) =>
    apiRequest<{ message: string }>(`/admin/platform/trainers/${id}`, { method: 'DELETE' }),
}

export const trainerManagerApi = {
  getOverview: () => apiRequest<TrainerOverview>('/trainer/overview'),

  getStudentPerformance: (search?: string, batchId?: string) => {
    const qs = new URLSearchParams()
    if (search) qs.set('search', search)
    if (batchId) qs.set('batchId', batchId)
    return apiRequest<StudentPerformance[]>(`/trainer/students-performance?${qs.toString()}`)
  },

  listAnnouncements: () => apiRequest<WebsiteAnnouncement[]>('/trainer/announcements'),

  listPublicAnnouncements: (audience: 'HOMEPAGE' | 'STUDENTS' = 'HOMEPAGE') =>
    apiRequest<WebsiteAnnouncement[]>(`/public/announcements?audience=${audience}`, { skipAuth: true }),

  createAnnouncement: (payload: Partial<WebsiteAnnouncement>) =>
    apiRequest<WebsiteAnnouncement>('/trainer/announcements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAnnouncement: (id: string, payload: Partial<WebsiteAnnouncement>) =>
    apiRequest<WebsiteAnnouncement>(`/trainer/announcements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteAnnouncement: (id: string) =>
    apiRequest<{ message: string }>(`/trainer/announcements/${id}`, { method: 'DELETE' }),

  listMailLogs: (page = 0, size = 25) =>
    apiRequest<PageResponse<DirectMailLog>>(`/trainer/mail/logs?page=${page}&size=${size}`),

  sendDirectMail: (payload: { targetType: string; recipientEmail?: string; batchId?: string; subject: string; body: string }) =>
    apiRequest<{ recipientsTargeted: number; deliveredCount: number; deliveryStatus: string }>('/trainer/mail/send', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}
