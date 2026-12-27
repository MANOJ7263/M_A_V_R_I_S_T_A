import { apiRequest, downloadApiFile } from './apiClient'
import type { PageResponse } from '@/types/auth'

export type ApplicationPathway = 'STUDENT_INTERNSHIP' | 'EXPERIENCED_JOB' | 'INTERNATIONAL'

export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'ON_HOLD'
  | 'WITHDRAWN'

export interface ApplicationSubmissionPayload {
  pathway: ApplicationPathway
  saveAsDraft: boolean
  fullName: string
  email: string
  mobileNumber: string
  dob?: string | null
  gender?: string | null
  currentLocation: string
  country?: string | null
  timezone?: string | null
  collegeName?: string | null
  degree?: string | null
  department?: string | null
  graduationYear?: number | null
  academicStatus?: string | null
  targetRole?: string | null
  yearsExperience?: number | null
  currentCompany?: string | null
  noticePeriod?: string | null
  workAuthorizationNote?: string | null
  preferredDomain: string
  preferredTechnology?: string | null
  experienceLevel?: string | null
  internshipDuration?: string | null
  availableStartDate?: string | null
  skills?: string | null
  programmingLanguages?: string | null
  githubUrl?: string | null
  portfolioUrl?: string | null
  linkedinUrl?: string | null
  statementOfPurpose?: string | null
  termsAccepted: boolean
  privacyConsent: boolean
  accuracyConfirmed: boolean
}

export interface ApplicationSubmissionResponse {
  id: string
  applicationNumber: string
  pathway: ApplicationPathway
  status: ApplicationStatus
  fullName: string
  email: string
  emailVerified: boolean
  mobileNumber: string
  dob?: string | null
  gender?: string | null
  currentLocation: string
  country?: string | null
  timezone?: string | null
  collegeName?: string | null
  degree?: string | null
  department?: string | null
  graduationYear?: number | null
  academicStatus?: string | null
  targetRole?: string | null
  yearsExperience?: number | null
  currentCompany?: string | null
  noticePeriod?: string | null
  workAuthorizationNote?: string | null
  preferredDomain: string
  preferredTechnology?: string | null
  experienceLevel?: string | null
  internshipDuration?: string | null
  availableStartDate?: string | null
  skills?: string | null
  programmingLanguages?: string | null
  githubUrl?: string | null
  portfolioUrl?: string | null
  linkedinUrl?: string | null
  statementOfPurpose?: string | null
  hasResume: boolean
  hasSupportingDoc: boolean
  termsAccepted: boolean
  privacyConsent: boolean
  accuracyConfirmed: boolean
  acknowledgmentStatus?: string
  submittedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface AdminApplicationResponse extends ApplicationSubmissionResponse {
  internalNotes?: string | null
  assignedReviewerId?: string | null
  assignedReviewerName?: string | null
  assignedReviewerEmail?: string | null
  decisionEmailStatus?: string | null
}

export interface StaffReviewer {
  id: string
  fullName: string
  email: string
  roles: string
}

function buildMultipart(
  payload: ApplicationSubmissionPayload,
  resume?: File | null,
  supportingDoc?: File | null
): FormData {
  const fd = new FormData()
  fd.append('application', JSON.stringify(payload))
  if (resume) fd.append('resume', resume)
  if (supportingDoc) fd.append('supportingDoc', supportingDoc)
  return fd
}

async function downloadAuthenticatedFile(relativePath: string, fallbackName: string) {
  return downloadApiFile(relativePath, fallbackName)
}

export const applicationCenterApi = {
  createApplication: (
    payload: ApplicationSubmissionPayload,
    resume?: File | null,
    supportingDoc?: File | null
  ) =>
    apiRequest<ApplicationSubmissionResponse>('/applications', {
      method: 'POST',
      body: buildMultipart(payload, resume, supportingDoc),
    }),

  updateDraft: (
    id: string,
    payload: ApplicationSubmissionPayload,
    resume?: File | null,
    supportingDoc?: File | null
  ) =>
    apiRequest<ApplicationSubmissionResponse>(`/applications/${id}`, {
      method: 'PUT',
      body: buildMultipart(payload, resume, supportingDoc),
    }),

  listMyApplications: () =>
    apiRequest<ApplicationSubmissionResponse[]>('/applications/my'),

  trackMyApplication: (applicationNumber: string) =>
    apiRequest<ApplicationSubmissionResponse>(
      `/applications/track?applicationNumber=${encodeURIComponent(applicationNumber.trim())}`
    ),

  withdrawApplication: (id: string) =>
    apiRequest<ApplicationSubmissionResponse>(`/applications/${id}/withdraw`, {
      method: 'PATCH',
    }),

  downloadOwnFile: (id: string, kind: 'resume' | 'supporting') =>
    downloadAuthenticatedFile(`/applications/${id}/files/${kind}`, `${kind}.pdf`),

  // Admin / HR
  listAdminApplications: (params: {
    pathway?: string
    status?: string
    domain?: string
    search?: string
    page?: number
    size?: number
  }) => {
    const qs = new URLSearchParams()
    if (params.pathway && params.pathway !== 'ALL') qs.set('pathway', params.pathway)
    if (params.status && params.status !== 'ALL') qs.set('status', params.status)
    if (params.domain && params.domain !== 'ALL') qs.set('domain', params.domain)
    if (params.search?.trim()) qs.set('search', params.search.trim())
    qs.set('page', String(params.page ?? 0))
    qs.set('size', String(params.size ?? 50))
    return apiRequest<PageResponse<AdminApplicationResponse>>(`/admin/applications?${qs.toString()}`)
  },

  listReviewers: () =>
    apiRequest<StaffReviewer[]>('/admin/applications/reviewers'),

  assignReviewer: (id: string, reviewerId: string) =>
    apiRequest<AdminApplicationResponse>(`/admin/applications/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ reviewerId }),
    }),

  updateInternalNotes: (id: string, internalNotes: string) =>
    apiRequest<AdminApplicationResponse>(`/admin/applications/${id}/notes`, {
      method: 'PATCH',
      body: JSON.stringify({ internalNotes }),
    }),

  updateStatus: (id: string, status: ApplicationStatus, reviewerNote: string, sendEmail: boolean) =>
    apiRequest<AdminApplicationResponse>(`/admin/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reviewerNote, sendEmail }),
    }),

  downloadApplicantFile: (id: string, kind: 'resume' | 'supporting', applicantName: string) =>
    downloadAuthenticatedFile(
      `/admin/applications/${id}/files/${kind}`,
      `${applicantName.replace(/\s+/g, '-').toLowerCase()}-${kind}.pdf`
    ),

  exportCsv: (params: { pathway?: string; status?: string; domain?: string; search?: string }) => {
    const qs = new URLSearchParams()
    if (params.pathway && params.pathway !== 'ALL') qs.set('pathway', params.pathway)
    if (params.status && params.status !== 'ALL') qs.set('status', params.status)
    if (params.domain && params.domain !== 'ALL') qs.set('domain', params.domain)
    if (params.search?.trim()) qs.set('search', params.search.trim())
    return downloadAuthenticatedFile(`/admin/applications/export?${qs.toString()}`, 'mavrista-applications.csv')
  },
}
