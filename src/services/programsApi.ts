import { apiRequest } from './apiClient'
import type { PageResponse } from '@/types/auth'

export const PROGRAM_CATEGORIES = [
  'Java Development',
  'Full Stack Java',
  'Python Development',
  'Web Development',
  'React Development',
  'Data Science',
  'Artificial Intelligence',
  'Machine Learning',
  'Mobile Development',
  'UI/UX Design',
] as const

export interface TrainingProgramItem {
  id: string
  title: string
  slug: string
  category: string
  shortDescription: string
  description: string
  skillLevel: string
  deliveryMethod: string
  eligibility: string
  requirements?: string | null
  learningObjectives?: string | null
  syllabusTopics?: string | null
  skills?: string | null
  projectsSummary?: string | null
  faqs?: string | null
  durationOptions: string
  feeInr: number
  enrollmentOpen: boolean
  active: boolean
  availableBatchCount: number
  totalAvailableSeats: number
}

export interface TrainingProgramPayload {
  title: string
  slug?: string
  category: string
  shortDescription?: string
  description: string
  skillLevel: string
  deliveryMethod: string
  eligibility: string
  requirements?: string
  learningObjectives?: string
  syllabusTopics?: string
  skills?: string
  projectsSummary?: string
  faqs?: string
  durationOptions: string
  feeInr: number
  enrollmentOpen: boolean
  active: boolean
}

export interface TrainingModuleItem {
  id: string
  moduleOrder: number
  title: string
  durationLabel?: string | null
  topics: string
}

export type BatchStatus = 'UPCOMING' | 'OPEN' | 'CLOSED' | 'IN_PROGRESS' | 'COMPLETED'

export interface InternshipBatchItem {
  id: string
  batchCode: string
  name: string
  startDate: string
  endDate: string
  maxSeats: number
  enrolledSeats: number
  availableSeats: number
  status: BatchStatus
  coordinatorId?: string | null
  coordinatorName?: string | null
}

export interface ProgramDetailPayload {
  program: TrainingProgramItem
  modules: TrainingModuleItem[]
  batches: InternshipBatchItem[]
  relatedPrograms: TrainingProgramItem[]
}

export interface ProgramApplicationPayload {
  batchId?: string
  selectedDuration: string
  collegeName?: string
  phoneNumber?: string
  statementOfPurpose?: string
}

export interface ProgramApplicationItem {
  id: string
  applicationNumber: string
  programTitle: string
  programSlug: string
  batchCode?: string | null
  batchName?: string | null
  selectedDuration: string
  status: string
  createdAt: string
}

export const programsApi = {
  listPublicPrograms: () =>
    apiRequest<TrainingProgramItem[]>('/public/programs', { skipAuth: true }),

  getPublicProgramBySlug: (slug: string) =>
    apiRequest<ProgramDetailPayload>(`/public/programs/${encodeURIComponent(slug)}`, { skipAuth: true }),

  applyToProgram: (slug: string, payload: ProgramApplicationPayload) =>
    apiRequest<ProgramApplicationItem>(`/programs/${encodeURIComponent(slug)}/apply`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listMyApplications: () =>
    apiRequest<ProgramApplicationItem[]>('/programs/my-applications'),

  listAdminPrograms: (params?: { q?: string; category?: string; page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params?.q) qs.set('q', params.q)
    if (params?.category) qs.set('category', params.category)
    qs.set('page', String(params?.page ?? 0))
    qs.set('size', String(params?.size ?? 100))
    return apiRequest<PageResponse<TrainingProgramItem>>(`/admin/programs?${qs.toString()}`)
  },

  createProgram: (payload: TrainingProgramPayload) =>
    apiRequest<TrainingProgramItem>('/admin/programs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProgram: (id: string, payload: TrainingProgramPayload) =>
    apiRequest<TrainingProgramItem>(`/admin/programs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleEnrollment: (id: string, enrollmentOpen: boolean) =>
    apiRequest<TrainingProgramItem>(`/admin/programs/${id}/enrollment`, {
      method: 'PATCH',
      body: JSON.stringify({ enrollmentOpen }),
    }),

  archiveProgram: (id: string) =>
    apiRequest<{ message: string }>(`/admin/programs/${id}`, {
      method: 'DELETE',
    }),

  listModules: (programId: string) =>
    apiRequest<TrainingModuleItem[]>(`/admin/programs/${programId}/modules`),

  createModule: (programId: string, payload: Omit<TrainingModuleItem, 'id'>) =>
    apiRequest<TrainingModuleItem>(`/admin/programs/${programId}/modules`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateModule: (moduleId: string, payload: Omit<TrainingModuleItem, 'id'>) =>
    apiRequest<TrainingModuleItem>(`/admin/programs/modules/${moduleId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  archiveModule: (moduleId: string) =>
    apiRequest<{ message: string }>(`/admin/programs/modules/${moduleId}`, {
      method: 'DELETE',
    }),

  listBatches: (programId: string) =>
    apiRequest<InternshipBatchItem[]>(`/admin/programs/${programId}/batches`),

  createBatch: (
    programId: string,
    payload: {
      batchCode: string
      name: string
      startDate: string
      endDate: string
      maxSeats: number
      status: BatchStatus
      coordinatorId?: string
    }
  ) =>
    apiRequest<InternshipBatchItem>(`/admin/programs/${programId}/batches`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBatch: (
    batchId: string,
    payload: {
      batchCode: string
      name: string
      startDate: string
      endDate: string
      maxSeats: number
      status: BatchStatus
      coordinatorId?: string
    }
  ) =>
    apiRequest<InternshipBatchItem>(`/admin/programs/batches/${batchId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  archiveBatch: (batchId: string) =>
    apiRequest<{ message: string }>(`/admin/programs/batches/${batchId}`, {
      method: 'DELETE',
    }),
}
