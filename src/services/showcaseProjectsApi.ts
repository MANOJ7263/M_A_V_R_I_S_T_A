import { apiRequest } from './apiClient'
import { resolvePublicMediaUrl } from './aboutCmsApi'
import type { PageResponse } from '@/types/auth'
import type { ShowcaseProject } from './homepageCmsApi'

export interface ProjectCategory {
  id: string
  name: string
  slug: string
  description?: string | null
  displayOrder: number
  active: boolean
}

export interface ShowcaseProjectDetail extends ShowcaseProject {
  slug: string
  overview?: string | null
  problemStatement?: string | null
  objectives?: string | null
  features?: string | null
  functionalModules?: string | null
  architectureOverview?: string | null
  learningOutcomes?: string | null
  documentation?: string | null
  screenshotPaths?: string[]
  screenshotUrls?: string[]
  difficultyLevel: string
  status: string
  visibility: string
  confidentialSource?: boolean
}

export interface ProjectPortfolioPayload {
  categories: ProjectCategory[]
  projects: ShowcaseProject[]
}

export { resolvePublicMediaUrl }

export const showcaseProjectsApi = {
  getPublicPortfolio: () =>
    apiRequest<ProjectPortfolioPayload>('/public/portfolio', { skipAuth: true }),

  getPublicProjectBySlug: (slug: string) =>
    apiRequest<ShowcaseProjectDetail>(`/public/projects/${encodeURIComponent(slug)}`, { skipAuth: true }),

  // Admin Projects
  listAdminProjects: () =>
    apiRequest<PageResponse<ShowcaseProjectDetail>>('/admin/showcase-projects?size=100'),

  createAdminProject: (payload: Partial<ShowcaseProjectDetail>) =>
    apiRequest<ShowcaseProjectDetail>('/admin/showcase-projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAdminProject: (id: string, payload: Partial<ShowcaseProjectDetail>) =>
    apiRequest<ShowcaseProjectDetail>(`/admin/showcase-projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  uploadThumbnail: (id: string, file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiRequest<ShowcaseProjectDetail>(`/admin/showcase-projects/${id}/thumbnail`, {
      method: 'POST',
      body: fd,
    })
  },

  uploadScreenshots: (id: string, files: File[]) => {
    const fd = new FormData()
    files.forEach((f) => fd.append('files', f))
    return apiRequest<ShowcaseProjectDetail>(`/admin/showcase-projects/${id}/screenshots`, {
      method: 'POST',
      body: fd,
    })
  },

  removeScreenshot: (id: string, path: string) =>
    apiRequest<ShowcaseProjectDetail>(
      `/admin/showcase-projects/${id}/screenshots?path=${encodeURIComponent(path)}`,
      { method: 'DELETE' }
    ),

  archiveAdminProject: (id: string) =>
    apiRequest<{ message: string }>(`/admin/showcase-projects/${id}`, {
      method: 'DELETE',
    }),

  deleteAdminProjectPermanently: (id: string) =>
    apiRequest<{ message: string }>(`/admin/showcase-projects/${id}/permanent`, {
      method: 'DELETE',
    }),

  // Admin Project Categories
  listAdminCategories: () =>
    apiRequest<ProjectCategory[]>('/admin/showcase-projects/categories'),

  createAdminCategory: (payload: Omit<ProjectCategory, 'id'>) =>
    apiRequest<ProjectCategory>('/admin/showcase-projects/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAdminCategory: (id: string, payload: Omit<ProjectCategory, 'id'>) =>
    apiRequest<ProjectCategory>(`/admin/showcase-projects/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  archiveAdminCategory: (id: string) =>
    apiRequest<{ message: string }>(`/admin/showcase-projects/categories/${id}`, {
      method: 'DELETE',
    }),
}
