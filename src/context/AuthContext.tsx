import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { RoleName, StaffOtpChallenge, UserSession } from '@/types/auth'
import { apiRequest } from '@/services/apiClient'

export interface RegisterPayload {
  fullName: string
  email: string
  mobileNumber: string
  password: string
  confirmPassword: string
  termsAccepted: boolean
}

export interface LoginResult {
  session?: UserSession
  otpChallenge?: StaffOtpChallenge
}

interface AuthContextType {
  user: UserSession | null
  loading: boolean
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<LoginResult>
  staffLogin: (identifier: string, password: string, rememberMe?: boolean) => Promise<StaffOtpChallenge>
  verifyStaffOtp: (challengeId: string, otp: string, rememberMe?: boolean) => Promise<UserSession>
  resendStaffOtp: (challengeId: string) => Promise<StaffOtpChallenge>
  register: (payload: RegisterPayload) => Promise<{ message: string }>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  setProfileCompleted: (status: boolean) => void
  updateUserLocal: (next: UserSession) => void
  hasRole: (...roles: (RoleName | string)[]) => boolean
  hasPermission: (...permissions: string[]) => boolean
  isStaff: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null)
  const [loading, setLoading] = useState(true)

  const syncWithServer = useCallback(async () => {
    try {
      const me = await apiRequest<UserSession>('/auth/me')
      setUser(me)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.removeItem('mavrista_user')
    } catch {
      // Ignore storage access restrictions
    }
    syncWithServer()
  }, [syncWithServer])

  const login = async (identifier: string, password: string, rememberMe = false): Promise<LoginResult> => {
    const data = await apiRequest<UserSession | StaffOtpChallenge>('/auth/login', {
      method: 'POST',
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify({ identifier, email: identifier, password, rememberMe }),
    })
    if ('otpRequired' in data && data.otpRequired) {
      return { otpChallenge: data }
    }
    const session = data as UserSession
    setUser(session)
    return { session }
  }

  const staffLogin = async (identifier: string, password: string, rememberMe = false): Promise<StaffOtpChallenge> => {
    return apiRequest<StaffOtpChallenge>('/auth/staff/login', {
      method: 'POST',
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify({ identifier, email: identifier, password, rememberMe }),
    })
  }

  const verifyStaffOtp = async (challengeId: string, otp: string, rememberMe = false): Promise<UserSession> => {
    const session = await apiRequest<UserSession>('/auth/staff/verify-otp', {
      method: 'POST',
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify({ challengeId, otp, rememberMe }),
    })
    setUser(session)
    return session
  }

  const resendStaffOtp = async (challengeId: string): Promise<StaffOtpChallenge> => {
    return apiRequest<StaffOtpChallenge>('/auth/staff/resend-otp', {
      method: 'POST',
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify({ challengeId }),
    })
  }

  const register = async (payload: RegisterPayload) => {
    return apiRequest<{ message: string }>('/auth/register', {
      method: 'POST',
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify(payload),
    })
  }

  const logout = async () => {
    setUser(null)
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        skipAuth: true,
        retryOn401: false,
      })
    } catch {
      // Cookies already cleared or unreachable
    }
  }

  const setProfileCompleted = (status: boolean) => {
    if (user) {
      setUser({ ...user, profileCompleted: status })
    }
  }

  const updateUserLocal = (next: UserSession) => {
    setUser(next)
  }

  const hasRole = (...roles: (RoleName | string)[]) => {
    if (!user?.roles) return false
    return roles.some((role) => user.roles.includes(role))
  }

  const hasPermission = (...permissions: string[]) => {
    if (!user) return false
    if (user.roles?.includes('ROLE_SUPER_ADMIN')) return true
    return permissions.some((perm) => user.permissions?.includes(perm))
  }

  const isStaff = Boolean(
    user?.roles?.some((r) => r !== 'ROLE_STUDENT')
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        staffLogin,
        verifyStaffOtp,
        resendStaffOtp,
        register,
        logout,
        refreshSession: syncWithServer,
        setProfileCompleted,
        updateUserLocal,
        hasRole,
        hasPermission,
        isStaff,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
