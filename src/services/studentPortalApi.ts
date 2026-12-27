import { apiRequest, downloadApiFile, getApiBaseUrl } from './apiClient'
import type { PageResponse } from '@/types/auth'
import type { ApplicationSubmissionResponse } from './applicationCenterApi'
import type { ProgramApplicationItem } from './programsApi'

export interface ActivityPoint {
  title: string
  subtitle: string
  status: string
  timestamp: string
}

export interface StudentDashboardSummary {
  studentCode?: string | null
  internshipCode?: string | null
  welcomeName: string
  email: string
  applicationStatus: string
  internshipDomain?: string | null
  assignedBatchCode?: string | null
  assignedBatchName?: string | null
  coordinatorName?: string | null
  coordinatorEmail?: string | null
  startDate?: string | null
  endDate?: string | null
  profileCompletionPercent: number
  totalAssignedTasks: number
  completedTasks: number
  inProgressTasks: number
  pendingTasks: number
  underReviewTasks: number
  overdueTasks: number
  projectsTotal: number
  projectsCompleted: number
  totalSubmissions: number
  approvedSubmissions: number
  submissionApprovalRate: number
  completionPercentage: number
  unreadNotifications: number
  statusBreakdown: Record<string, number>
  timeline: ActivityPoint[]
  activityHistory: ActivityPoint[]
}

export interface StudentProfileDetail {
  id?: string | null
  userId: string
  studentCode?: string | null
  internshipCode?: string | null
  firstName: string
  lastName: string
  email: string
  accountActive: boolean
  emailVerified: boolean
  mobileNumber?: string | null
  whatsappNumber?: string | null
  gender?: string | null
  dob?: string | null
  city?: string | null
  state?: string | null
  collegeName?: string | null
  university?: string | null
  degree?: string | null
  branchDepartment?: string | null
  expectedGraduationYear?: number | null
  currentYearOfStudy?: string | null
  areasOfInterest?: string | null
  languagesKnown?: string | null
  skillLevel?: string | null
  hadPastInternship?: boolean | null
  pastInternshipDetails?: string | null
  internshipDomain?: string | null
  internshipDuration?: string | null
  hasDomainProjects?: boolean | null
  projectDetails?: string | null
  githubUrl?: string | null
  linkedinUrl?: string | null
  portfolioUrl?: string | null
  expectations?: string | null
  preferredCommunication?: string | null
  hasResume: boolean
  hasProfilePicture: boolean
  applicationStatus: string
  assignedBatchId?: string | null
  assignedBatchCode?: string | null
  assignedBatchName?: string | null
  coordinatorName?: string | null
  coordinatorEmail?: string | null
  startDate?: string | null
  endDate?: string | null
  profileCompletionPercent: number
  missingFields: string[]
  createdAt?: string | null
  updatedAt?: string | null
}

export interface StudentInternshipOverview {
  internshipCode?: string | null
  studentCode?: string | null
  internshipDomain?: string | null
  internshipDuration?: string | null
  applicationStatus: string
  batchId?: string | null
  batchCode?: string | null
  batchName?: string | null
  batchStatus?: string | null
  startDate?: string | null
  endDate?: string | null
  coordinatorName?: string | null
  coordinatorEmail?: string | null
  centralApplications: ApplicationSubmissionResponse[]
  programApplications: ProgramApplicationItem[]
}

export interface TaskSubmissionItem {
  id: string
  taskId: string
  taskCode: string
  taskTitle: string
  studentId: string
  studentName: string
  studentEmail: string
  versionNumber: number
  submissionUrl?: string | null
  githubUrl?: string | null
  liveDemoUrl?: string | null
  hasZipFile: boolean
  hasDocPdf: boolean
  notes?: string | null
  studentComments?: string | null
  status: string
  evaluationStatus: string
  score?: number | null
  maxScore: number
  feedback?: string | null
  reviewerName?: string | null
  submittedAt: string
  reviewedAt?: string | null
}

export interface StudentTaskItem {
  id: string
  taskCode: string
  title: string
  description?: string | null
  category?: string | null
  priority: string
  instructions: string
  requirements?: string | null
  expectedOutput?: string | null
  referenceMaterials?: string | null
  hasAttachment: boolean
  submissionGuidelines?: string | null
  evaluationCriteria?: string | null
  weekNumber: number
  assignedDate?: string | null
  dueDate?: string | null
  maxScore: number
  projectId?: string | null
  projectTitle?: string | null
  batchId?: string | null
  batchName?: string | null
  status: string
  overdue: boolean
  submissionCount: number
  latestSubmission?: TaskSubmissionItem | null
  submissionHistory: TaskSubmissionItem[]
  createdAt: string
}

export interface StudentProjectItem {
  id: string
  title: string
  slug?: string | null
  category: string
  description: string
  overview?: string | null
  functionalModules?: string | null
  documentation?: string | null
  techStack?: string | null
  totalTasks: number
  completedTasks: number
  progressPercent: number
  status: string
  tasks: StudentTaskItem[]
}

export interface IssuedDocumentItem {
  id: string
  documentType: string
  documentNumber: string
  verificationCode: string
  title: string
  issuedByEmail: string
  issuedAt: string
  revoked: boolean
  batchName?: string | null
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  type: string
  read: boolean
  link?: string | null
  createdAt: string
}

export interface SupportTicketItem {
  id: string
  ticketNumber: string
  subject: string
  category: string
  message: string
  status: string
  adminReply?: string | null
  createdAt: string
}

export interface AdminStudentDetail {
  profile: StudentProfileDetail
  internalNotes?: string | null
  reviewerNotes?: string | null
  recentSubmissions: TaskSubmissionItem[]
  recentLogins: Array<{
    id: string
    emailAttempted: string
    success: boolean
    failureReason?: string | null
    ipAddress?: string | null
    createdAt: string
  }>
}

export interface AdminTaskItem {
  id: string
  taskCode: string
  title: string
  description?: string | null
  category?: string | null
  priority: string
  instructions: string
  requirements?: string | null
  expectedOutput?: string | null
  referenceMaterials?: string | null
  hasAttachment: boolean
  submissionGuidelines?: string | null
  evaluationCriteria?: string | null
  weekNumber: number
  assignedDate?: string | null
  dueDate?: string | null
  maxScore: number
  projectId?: string | null
  projectTitle?: string | null
  batchId?: string | null
  batchName?: string | null
  assignedStudentId?: string | null
  assignedStudentName?: string | null
  createdAt: string
}

export interface TaskAnalytics {
  totalTasks: number
  totalSubmissions: number
  pendingReviews: number
  approvedSubmissions: number
  revisionRequests: number
  approvalRatePercent: number
  averageScore: number
  tasksByPriority: Record<string, number>
  submissionsByStatus: Record<string, number>
}

export function getStudentPictureUrl(): string {
  return `${getApiBaseUrl()}/student/profile/picture`
}

export const studentPortalApi = {
  getDashboard: () => apiRequest<StudentDashboardSummary>('/student/dashboard'),

  getProfile: () => apiRequest<StudentProfileDetail>('/student/profile'),
  updateProfile: (payload: Record<string, any>) =>
    apiRequest<StudentProfileDetail>('/student/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  uploadPicture: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiRequest<StudentProfileDetail>('/student/profile/picture', { method: 'POST', body: fd })
  },
  uploadResume: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiRequest<StudentProfileDetail>('/student/profile/resume', { method: 'POST', body: fd })
  },
  downloadOwnResume: () => downloadApiFile('/student/profile/resume', 'student-resume.pdf'),

  getInternship: () => apiRequest<StudentInternshipOverview>('/student/internship'),
  getProjects: () => apiRequest<StudentProjectItem[]>('/student/projects'),

  listTasks: (params: {
    search?: string
    status?: string
    priority?: string
    category?: string
    sortBy?: string
    page?: number
    size?: number
  }) => {
    const qs = new URLSearchParams()
    if (params.search?.trim()) qs.set('search', params.search.trim())
    if (params.status && params.status !== 'ALL') qs.set('status', params.status)
    if (params.priority && params.priority !== 'ALL') qs.set('priority', params.priority)
    if (params.category && params.category !== 'ALL') qs.set('category', params.category)
    if (params.sortBy) qs.set('sortBy', params.sortBy)
    qs.set('page', String(params.page ?? 0))
    qs.set('size', String(params.size ?? 12))
    return apiRequest<PageResponse<StudentTaskItem>>(`/student/tasks?${qs.toString()}`)
  },

  getTaskDetail: (taskId: string) => apiRequest<StudentTaskItem>(`/student/tasks/${taskId}`),
  updateTaskStatus: (taskId: string, status: 'NOT_STARTED' | 'IN_PROGRESS') =>
    apiRequest<StudentTaskItem>(`/student/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  downloadTaskAttachment: (taskId: string) =>
    downloadApiFile(`/student/tasks/${taskId}/attachment`, 'task-resource'),

  submitTask: (
    taskId: string,
    params: {
      githubUrl?: string
      liveDemoUrl?: string
      notes?: string
      comments?: string
      zipFile?: File | null
      docPdf?: File | null
    }
  ) => {
    const fd = new FormData()
    if (params.githubUrl) fd.append('githubUrl', params.githubUrl)
    if (params.liveDemoUrl) fd.append('liveDemoUrl', params.liveDemoUrl)
    if (params.notes) fd.append('notes', params.notes)
    if (params.comments) fd.append('comments', params.comments)
    if (params.zipFile) fd.append('zipFile', params.zipFile)
    if (params.docPdf) fd.append('docPdf', params.docPdf)
    return apiRequest<TaskSubmissionItem>(`/student/tasks/${taskId}/submissions`, {
      method: 'POST',
      body: fd,
    })
  },

  listSubmissions: () => apiRequest<TaskSubmissionItem[]>('/student/submissions'),
  downloadSubmissionFile: (subId: string, kind: 'zip' | 'doc') =>
    downloadApiFile(`/student/submissions/${subId}/files/${kind}`, `submission.${kind === 'doc' ? 'pdf' : 'zip'}`),
  listFeedback: () => apiRequest<TaskSubmissionItem[]>('/student/feedback'),

  listDocuments: () => apiRequest<IssuedDocumentItem[]>('/student/documents'),

  listNotifications: () => apiRequest<NotificationItem[]>('/student/notifications'),
  markNotificationRead: (id: string) =>
    apiRequest<NotificationItem>(`/student/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    apiRequest<{ message: string }>('/student/notifications/read-all', { method: 'PATCH' }),

  listSupportTickets: () => apiRequest<SupportTicketItem[]>('/student/support'),
  createSupportTicket: (payload: { subject: string; category: string; message: string }) =>
    apiRequest<SupportTicketItem>('/student/support', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin Students (Module 10)
  listAdminStudents: (params: { search?: string; batchId?: string; status?: string; page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params.search?.trim()) qs.set('search', params.search.trim())
    if (params.batchId && params.batchId !== 'ALL') qs.set('batchId', params.batchId)
    if (params.status && params.status !== 'ALL') qs.set('status', params.status)
    qs.set('page', String(params.page ?? 0))
    qs.set('size', String(params.size ?? 50))
    return apiRequest<PageResponse<StudentProfileDetail>>(`/admin/students?${qs.toString()}`)
  },
  getAdminStudentDetail: (profileId: string) =>
    apiRequest<AdminStudentDetail>(`/admin/students/${profileId}`),
  updateAdminStudent: (profileId: string, payload: Record<string, any>) =>
    apiRequest<AdminStudentDetail>(`/admin/students/${profileId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  assignStudentBatch: (profileId: string, payload: { batchId: string; startDate?: string; endDate?: string }) =>
    apiRequest<AdminStudentDetail>(`/admin/students/${profileId}/batch`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  assignStudentCoordinator: (profileId: string, coordinatorId: string) =>
    apiRequest<AdminStudentDetail>(`/admin/students/${profileId}/coordinator`, {
      method: 'PATCH',
      body: JSON.stringify({ coordinatorId }),
    }),
  setStudentAccountActive: (profileId: string, active: boolean) =>
    apiRequest<AdminStudentDetail>(`/admin/students/${profileId}/deactivate`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    }),
  listCoordinators: () => apiRequest<Array<{ id: string; fullName: string; email: string; roles: string }>>('/admin/students/coordinators'),
  listAdminBatchesForStudents: () => apiRequest<Array<{ id: string; batchCode: string; name: string }>>('/admin/students/batches'),
  downloadAdminStudentFile: (profileId: string, kind: 'resume' | 'picture', name: string) =>
    downloadApiFile(`/admin/students/${profileId}/files/${kind}`, `${name}-${kind}`),

  // Admin Tasks & Submissions (Module 11)
  listAdminTasks: (params: { batchId?: string; priority?: string; category?: string; search?: string }) => {
    const qs = new URLSearchParams()
    if (params.batchId && params.batchId !== 'ALL') qs.set('batchId', params.batchId)
    if (params.priority && params.priority !== 'ALL') qs.set('priority', params.priority)
    if (params.category && params.category !== 'ALL') qs.set('category', params.category)
    if (params.search?.trim()) qs.set('search', params.search.trim())
    qs.set('size', '100')
    return apiRequest<PageResponse<AdminTaskItem>>(`/admin/tasks?${qs.toString()}`)
  },
  createAdminTask: (payload: Record<string, any>) =>
    apiRequest<AdminTaskItem>('/admin/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateAdminTask: (id: string, payload: Record<string, any>) =>
    apiRequest<AdminTaskItem>(`/admin/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  uploadTaskAttachment: (id: string, file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiRequest<AdminTaskItem>(`/admin/tasks/${id}/attachment`, { method: 'POST', body: fd })
  },
  assignAdminTask: (id: string, payload: { batchId?: string; studentUserId?: string }) =>
    apiRequest<AdminTaskItem>(`/admin/tasks/${id}/assign`, { method: 'POST', body: JSON.stringify(payload) }),
  archiveAdminTask: (id: string) =>
    apiRequest<{ message: string }>(`/admin/tasks/${id}`, { method: 'DELETE' }),
  listAdminSubmissions: (params: { status?: string; batchId?: string; taskId?: string; search?: string }) => {
    const qs = new URLSearchParams()
    if (params.status && params.status !== 'ALL') qs.set('status', params.status)
    if (params.batchId && params.batchId !== 'ALL') qs.set('batchId', params.batchId)
    if (params.taskId && params.taskId !== 'ALL') qs.set('taskId', params.taskId)
    if (params.search?.trim()) qs.set('search', params.search.trim())
    qs.set('size', '100')
    return apiRequest<PageResponse<TaskSubmissionItem>>(`/admin/tasks/submissions?${qs.toString()}`)
  },
  evaluateSubmission: (subId: string, payload: { status: string; score?: number | null; feedback?: string }) =>
    apiRequest<TaskSubmissionItem>(`/admin/tasks/submissions/${subId}/evaluate`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  downloadAdminSubmissionFile: (subId: string, kind: 'zip' | 'doc') =>
    downloadApiFile(`/admin/tasks/submissions/${subId}/files/${kind}`, `submission.${kind === 'doc' ? 'pdf' : 'zip'}`),
  getTaskAnalytics: () => apiRequest<TaskAnalytics>('/admin/tasks/analytics'),
  listTaskBatches: () => apiRequest<Array<{ id: string; batchCode: string; name: string }>>('/admin/tasks/batches'),
  listTaskProjects: () => apiRequest<Array<{ id: string; title: string }>>('/admin/tasks/projects'),
  listTaskStudents: () => apiRequest<Array<{ id: string; fullName: string; email: string }>>('/admin/tasks/students'),
}
