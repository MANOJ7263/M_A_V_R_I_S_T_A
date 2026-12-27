import { apiRequest } from './apiClient'
import type { PageResponse } from '@/types/auth'
import type { ItServiceOffering } from './servicesApi'

export interface DomainSummary {
  id: string
  title: string
  slug: string
  category: string
  description: string
  skills?: string | null
  durationOptions: string
  feeInr: number
}

export interface ShowcaseProject {
  id: string
  title: string
  slug?: string
  category: string
  description: string
  techStack?: string | null
  thumbnailPath?: string | null
  thumbnailUrl?: string | null
  difficultyLevel?: string
  status?: string
  visibility?: string
  screenshotUrls?: string[]
  repoTemplateUrl?: string | null
  featured: boolean
}

export interface CompanyStat {
  id: string
  label: string
  valueText: string
  helperText?: string | null
  displayOrder: number
  published: boolean
}

export interface CmsTestimonial {
  id: string
  authorName: string
  authorRole: string
  organization?: string | null
  quote: string
  rating: number
  consentGiven: boolean
  published: boolean
}

export interface HomepagePayload {
  services: ItServiceOffering[]
  domains: DomainSummary[]
  projects: ShowcaseProject[]
  stats: CompanyStat[]
  testimonials: CmsTestimonial[]
}

export const homepageCmsApi = {
  getPublicHomepage: () =>
    apiRequest<HomepagePayload>('/public/homepage', { skipAuth: true }),

  listPublicProjects: () =>
    apiRequest<ShowcaseProject[]>('/public/projects', { skipAuth: true }),

  // Admin Stats
  listAdminStats: () =>
    apiRequest<PageResponse<CompanyStat>>('/admin/cms/stats?size=100'),
  createStat: (payload: Omit<CompanyStat, 'id'>) =>
    apiRequest<CompanyStat>('/admin/cms/stats', { method: 'POST', body: JSON.stringify(payload) }),
  updateStat: (id: string, payload: Omit<CompanyStat, 'id'>) =>
    apiRequest<CompanyStat>(`/admin/cms/stats/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  archiveStat: (id: string) =>
    apiRequest<{ message: string }>(`/admin/cms/stats/${id}`, { method: 'DELETE' }),

  // Admin Testimonials
  listAdminTestimonials: () =>
    apiRequest<PageResponse<CmsTestimonial>>('/admin/cms/testimonials?size=100'),
  createTestimonial: (payload: Omit<CmsTestimonial, 'id'>) =>
    apiRequest<CmsTestimonial>('/admin/cms/testimonials', { method: 'POST', body: JSON.stringify(payload) }),
  updateTestimonial: (id: string, payload: Omit<CmsTestimonial, 'id'>) =>
    apiRequest<CmsTestimonial>(`/admin/cms/testimonials/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  archiveTestimonial: (id: string) =>
    apiRequest<{ message: string }>(`/admin/cms/testimonials/${id}`, { method: 'DELETE' }),

  // Admin Projects
  listAdminProjects: () =>
    apiRequest<PageResponse<ShowcaseProject>>('/admin/cms/projects?size=100'),
  createProject: (payload: Omit<ShowcaseProject, 'id'>) =>
    apiRequest<ShowcaseProject>('/admin/cms/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id: string, payload: Omit<ShowcaseProject, 'id'>) =>
    apiRequest<ShowcaseProject>(`/admin/cms/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  archiveProject: (id: string) =>
    apiRequest<{ message: string }>(`/admin/cms/projects/${id}`, { method: 'DELETE' }),
}
