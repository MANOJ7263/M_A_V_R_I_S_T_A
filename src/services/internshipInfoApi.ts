import { apiRequest } from './apiClient'
import type { TrainingProgramItem } from './programsApi'

export interface InternshipProgramConfig {
  heroTitle: string
  heroDescription: string
  durationSummary: string
  workMode: string
  eligibility: string
  requirements: string
  feesNote: string
  expectations: string
  completionCriteria: string
  whatStudentsReceive: string
  faqs?: string | null
  applicationsOpen: boolean
}

export interface BatchOverviewItem {
  id: string
  domainTitle: string
  domainSlug: string
  batchCode: string
  name: string
  startDate: string
  endDate: string
  availableSeats: number
  maxSeats: number
  status: string
}

export interface InternshipInfoPayload {
  config: InternshipProgramConfig
  domains: TrainingProgramItem[]
  openBatches: BatchOverviewItem[]
}

export const internshipInfoApi = {
  getPublicInfo: () =>
    apiRequest<InternshipInfoPayload>('/public/internship-info', { skipAuth: true }),

  getAdminConfig: () =>
    apiRequest<InternshipProgramConfig>('/admin/internship-info'),

  updateAdminConfig: (payload: InternshipProgramConfig) =>
    apiRequest<InternshipProgramConfig>('/admin/internship-info', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
}
