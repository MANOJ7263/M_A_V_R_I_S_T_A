import { apiRequest } from './apiClient'
import type { PageResponse } from '@/types/auth'

export interface ItServiceOffering {
  id: string
  title: string
  slug: string
  category: string
  summary: string
  description: string
  deliverables?: string | null
  iconName?: string | null
  imageUrl?: string | null
  technologies?: string | null
  problemStatement?: string | null
  benefits?: string | null
  features?: string | null
  processSteps?: string | null
  faqs?: string | null
  startingPriceInr?: number | null
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface ServiceDetailPayload {
  service: ItServiceOffering
  relatedServices: ItServiceOffering[]
}

export interface ItServicePayload {
  title: string
  slug?: string
  category: string
  summary: string
  description: string
  deliverables?: string
  iconName?: string
  imageUrl?: string
  technologies?: string
  problemStatement?: string
  benefits?: string
  features?: string
  processSteps?: string
  faqs?: string
  startingPriceInr?: number | null
  active: boolean
}

export type InquiryStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'DISCUSSION'
  | 'QUOTATION_SENT'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED'

export const INQUIRY_STATUS_OPTIONS: { label: string; value: InquiryStatus }[] = [
  { label: 'New', value: 'NEW' },
  { label: 'Contacted', value: 'CONTACTED' },
  { label: 'Discussion', value: 'DISCUSSION' },
  { label: 'Quotation Sent', value: 'QUOTATION_SENT' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Completed', value: 'COMPLETED' },
]

export interface ServiceInquiryItem {
  id: string
  inquiryNumber: string
  serviceId?: string | null
  serviceTitle: string
  assignedToId?: string | null
  assignedToName?: string | null
  clientName: string
  clientEmail: string
  clientPhone?: string | null
  companyName?: string | null
  requirements: string
  status: InquiryStatus
  acknowledgmentStatus?: string
  createdAt: string
  updatedAt: string
}

export interface StaffAssignee {
  id: string
  fullName: string
  email: string
  roles: string
}

export interface PublicInquiryPayload {
  serviceId?: string
  clientName: string
  clientEmail: string
  clientPhone?: string
  companyName?: string
  requirements: string
}

export const SERVICE_CATEGORIES = [
  'Website Development',
  'Web Application Development',
  'Mobile Application Development',
  'Enterprise Software Development',
  'API Development',
  'Database Design',
  'Cloud Solutions',
  'Deployment and Maintenance',
  'Technical Support',
] as const

export const servicesApi = {
  listPublicServices: () =>
    apiRequest<ItServiceOffering[]>('/public/services', { skipAuth: true }),

  getPublicServiceBySlug: (slug: string) =>
    apiRequest<ServiceDetailPayload>(`/public/services/${encodeURIComponent(slug)}`, { skipAuth: true }),

  submitInquiry: (payload: PublicInquiryPayload) =>
    apiRequest<ServiceInquiryItem>('/public/services/inquiries', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(payload),
    }),

  listAdminServices: (params?: { q?: string; category?: string; page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params?.q) qs.set('q', params.q)
    if (params?.category) qs.set('category', params.category)
    qs.set('page', String(params?.page ?? 0))
    qs.set('size', String(params?.size ?? 100))
    return apiRequest<PageResponse<ItServiceOffering>>(`/admin/services?${qs.toString()}`)
  },

  createService: (payload: ItServicePayload) =>
    apiRequest<ItServiceOffering>('/admin/services', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateService: (id: string, payload: ItServicePayload) =>
    apiRequest<ItServiceOffering>(`/admin/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  archiveService: (id: string) =>
    apiRequest<{ message: string }>(`/admin/services/${id}`, {
      method: 'DELETE',
    }),

  listAdminInquiries: (params?: { q?: string; status?: string; page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params?.q) qs.set('q', params.q)
    if (params?.status) qs.set('status', params.status)
    qs.set('page', String(params?.page ?? 0))
    qs.set('size', String(params?.size ?? 100))
    return apiRequest<PageResponse<ServiceInquiryItem>>(`/admin/inquiries?${qs.toString()}`)
  },

  listStaffAssignees: () =>
    apiRequest<StaffAssignee[]>('/admin/inquiries/assignees'),

  assignInquiry: (id: string, assigneeId: string | null) =>
    apiRequest<ServiceInquiryItem>(`/admin/inquiries/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ assigneeId }),
    }),

  updateInquiryStatus: (id: string, status: InquiryStatus) =>
    apiRequest<ServiceInquiryItem>(`/admin/inquiries/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  archiveInquiry: (id: string) =>
    apiRequest<{ message: string }>(`/admin/inquiries/${id}`, {
      method: 'DELETE',
    }),
}
