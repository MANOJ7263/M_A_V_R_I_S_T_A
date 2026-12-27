import { apiRequest, getApiBaseUrl } from './apiClient'
import type { PageResponse } from '@/types/auth'
import type { ItServiceOffering } from './servicesApi'
import type { CompanyStat, DomainSummary } from './homepageCmsApi'

export interface CompanyProfile {
  companyName: string
  heroTitle: string
  heroSubtitle: string
  overview: string
  mission: string
  vision: string
  coreValues?: string | null
  whatWeDo?: string | null
  itServicesSummary?: string | null
  softwareTrainingSummary?: string | null
  methodologySummary?: string | null
  whyChooseUsSummary?: string | null
  udyamNumber?: string | null
  dpiitNumber?: string | null
  location?: string | null
  contactEmail?: string | null
  updatedAt?: string
}

export interface TeamMember {
  id: string
  fullName: string
  roleTitle: string
  department?: string | null
  bio: string
  leadership: boolean
  profileImagePath?: string | null
  profileImageUrl?: string | null
  linkedinUrl?: string | null
  displayOrder: number
  active: boolean
}

export interface AboutPayload {
  companyProfile: CompanyProfile
  services: ItServiceOffering[]
  domains: DomainSummary[]
  stats: CompanyStat[]
  leadership: TeamMember[]
  teamMembers: TeamMember[]
}

export function resolvePublicMediaUrl(relativeApiPath?: string | null): string | null {
  if (!relativeApiPath) return null
  if (relativeApiPath.startsWith('http://') || relativeApiPath.startsWith('https://')) {
    return relativeApiPath
  }
  return `${getApiBaseUrl()}${relativeApiPath}`
}

export const aboutCmsApi = {
  getPublicAbout: () =>
    apiRequest<AboutPayload>('/public/about', { skipAuth: true }),

  getAdminCompanyProfile: () =>
    apiRequest<CompanyProfile>('/admin/cms/company-profile'),

  updateAdminCompanyProfile: (payload: CompanyProfile) =>
    apiRequest<CompanyProfile>('/admin/cms/company-profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  listAdminTeam: () =>
    apiRequest<PageResponse<TeamMember>>('/admin/cms/team?size=100'),

  createTeamMember: (member: Omit<TeamMember, 'id' | 'profileImagePath' | 'profileImageUrl'>, image?: File | null) => {
    const fd = new FormData()
    fd.append('member', JSON.stringify(member))
    if (image) fd.append('image', image)
    return apiRequest<TeamMember>('/admin/cms/team', {
      method: 'POST',
      body: fd,
    })
  },

  updateTeamMember: (id: string, member: Omit<TeamMember, 'id' | 'profileImagePath' | 'profileImageUrl'>, image?: File | null) => {
    const fd = new FormData()
    fd.append('member', JSON.stringify(member))
    if (image) fd.append('image', image)
    return apiRequest<TeamMember>(`/admin/cms/team/${id}`, {
      method: 'PUT',
      body: fd,
    })
  },

  archiveTeamMember: (id: string) =>
    apiRequest<{ message: string }>(`/admin/cms/team/${id}`, {
      method: 'DELETE',
    }),
}
