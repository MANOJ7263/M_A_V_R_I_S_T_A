export type RoleName =
  | 'ROLE_SUPER_ADMIN'
  | 'ROLE_ADMIN'
  | 'ROLE_TRAINER'
  | 'ROLE_HR_MANAGER'
  | 'ROLE_INTERNSHIP_COORDINATOR'
  | 'ROLE_PROJECT_MANAGER'
  | 'ROLE_TECHNICAL_REVIEWER'
  | 'ROLE_FINANCE_MANAGER'
  | 'ROLE_STUDENT'
  | 'ROLE_COLLEGE_ADMIN'

export interface UserSession {
  id: string
  email: string
  staffUsername?: string | null
  firstName: string
  lastName: string
  mobileNumber?: string | null
  emailVerified?: boolean
  active?: boolean
  deletionRequestedAt?: string | null
  roles: string[]
  permissions: string[]
  profileCompleted: boolean
  collegeId?: string | null
}

export interface StaffOtpChallenge {
  otpRequired: true
  challengeId: string
  maskedRecipient: string
  staffUsername: string
  expiresInSeconds: number
  deliveryStatus: string
  message: string
}

export interface ApiErrorPayload {
  status: number
  error: string
  message: string
  fieldErrors?: Record<string, string>
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}
