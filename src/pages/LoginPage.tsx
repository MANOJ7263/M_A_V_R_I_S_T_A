import React, { useState } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { apiRequest } from '@/services/apiClient'
import { useToast } from '@/context/ToastContext'
import { COURSES } from '@/data/courses'
import type { StaffOtpChallenge } from '@/types/auth'
import {
  ShieldCheck, Mail, Lock, ArrowRight, AlertCircle, KeyRound, MailCheck, ArrowLeft, RefreshCw,
  Code2, Coffee, Database, Cpu, Brain, MessageSquare,
  Terminal, Layers, GraduationCap, Award,
} from 'lucide-react'

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Code2, Coffee, Database, Cpu, Brain, MessageSquare, Terminal, Layers,
}

function CourseIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = ICON_MAP[name] || GraduationCap
  return <IconComponent className={className} />
}

export default function LoginPage() {
  const { login, verifyStaffOtp, resendStaffOtp } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [otpChallenge, setOtpChallenge] = useState<StaffOtpChallenge | null>(null)
  const [otpCode, setOtpCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  let courseSlug = searchParams.get('course')
  if (!courseSlug && location.state?.from?.search) {
    const redirectParams = new URLSearchParams(location.state.from.search)
    courseSlug = redirectParams.get('course')
  }

  const course = courseSlug ? COURSES.find((c) => c.slug === courseSlug) : null
  const redirectQuery = searchParams.get('redirect')
  const from = (location.state as any)?.from?.pathname || redirectQuery || (course ? `/apply?course=${course.slug}` : null)

  const navigateAfterAuth = (roles: string[]) => {
    if (roles.includes('ROLE_SUPER_ADMIN')) {
      navigate(from || '/portal/admin', { replace: true })
    } else if (roles.includes('ROLE_TRAINER')) {
      navigate(from || '/portal/trainer', { replace: true })
    } else if (roles.some((r) => r !== 'ROLE_STUDENT')) {
      navigate(from || '/portal', { replace: true })
    } else {
      navigate(from || '/student', { replace: true })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const result = await login(email, password, rememberMe)
      if (result.otpChallenge) {
        setOtpChallenge(result.otpChallenge)
        setOtpCode('')
        showToast('OTP Sent', { description: result.otpChallenge.message, variant: 'info' })
        return
      }
      if (result.session) {
        navigateAfterAuth(result.session.roles || [])
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otpChallenge) return
    setError(null)
    setLoading(true)
    try {
      const session = await verifyStaffOtp(otpChallenge.challengeId, otpCode.trim(), rememberMe)
      navigateAfterAuth(session.roles || [])
    } catch (err: any) {
      setError(err.message || 'Invalid or expired OTP code.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (!otpChallenge) return
    setResending(true)
    setError(null)
    try {
      const updated = await resendStaffOtp(otpChallenge.challengeId)
      setOtpChallenge(updated)
      showToast('OTP Re-sent', { description: updated.message, variant: 'success' })
    } catch (err: any) {
      setError(err.message || 'Unable to resend OTP.')
    } finally {
      setResending(false)
    }
  }

  const handleResendVerification = async () => {
    if (!email.trim()) {
      showToast('Enter your email above first', { variant: 'warning' })
      return
    }
    setResending(true)
    try {
      const res = await apiRequest<{ message: string }>('/auth/resend-verification', {
        method: 'POST',
        skipAuth: true,
        retryOn401: false,
        body: JSON.stringify({ email }),
      })
      showToast(res.message, { variant: 'success' })
    } catch (err: any) {
      showToast('Request failed', { description: err.message, variant: 'error' })
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 pt-32 pb-20 flex justify-center items-center px-4">
      <div
        className={`w-full bg-white dark:bg-navy-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden relative transition-all duration-300 ${
          course ? 'max-w-4xl grid md:grid-cols-2' : 'max-w-md'
        }`}
      >
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-teal-500 to-emerald-600 z-10" />

        <div className="p-8 flex flex-col justify-center">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 mb-4">
              {otpChallenge ? <MailCheck className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-space">
              {otpChallenge ? 'Staff OTP Verification' : course ? 'Sign In to Apply' : 'Welcome Back'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {otpChallenge
                ? `Enter the 6-digit OTP sent to ${otpChallenge.maskedRecipient}`
                : course
                  ? `Sign in to lock in your ${course.title} internship`
                  : 'Single login for Students, Trainers, and Admin'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-700 dark:text-rose-200 text-sm space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
              {error.toLowerCase().includes('verify') && !otpChallenge && (
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResendVerification}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-300 underline cursor-pointer"
                >
                  {resending ? 'Sending link...' : 'Resend verification link'}
                </button>
              )}
            </div>
          )}

          {!otpChallenge ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Email Address or Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="text"
                    id="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@university.edu or Username"
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="password"
                    id="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember this session securely (HTTP-only cookie)
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpVerify} className="space-y-4">
              <div className={`p-3 rounded-xl border text-xs ${
                otpChallenge.deliveryStatus === 'LOGGED_DEV'
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                  : 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200'
              }`}>
                <p>{otpChallenge.message}</p>
                {otpChallenge.deliveryStatus === 'LOGGED_DEV' && (
                  <p className="mt-1 font-semibold">
                    No mail sender configured in backend/.env yet — add GOOGLE_MAIL_WEBHOOK_URL (Google Apps Script webhook, no password needed) or SMTP credentials to send OTP to your Gmail inbox.
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="otp-code" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  6-Digit Verification OTP
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="block w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg text-center text-lg font-mono tracking-[0.5em] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md disabled:opacity-50 transition-all cursor-pointer"
              >
                {loading ? 'Verifying OTP...' : 'Verify OTP & Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setOtpChallenge(null)
                    setOtpCode('')
                    setError(null)
                  }}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1 font-semibold text-teal-600 hover:underline cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center space-y-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link
                to={course ? `/register?course=${course.slug}` : '/register'}
                className="font-semibold text-teal-600 dark:text-teal-400 hover:underline"
              >
                Sign Up
              </Link>
            </p>
            <p className="text-xs text-slate-400">
              Need verification?{' '}
              <Link to="/verify-email" className="text-teal-600 dark:text-teal-400 hover:underline">
                Verify Account
              </Link>
            </p>
          </div>
        </div>

        {course && (
          <div className="bg-gradient-to-br from-slate-900 to-teal-950 text-white p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10 space-y-6">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Selected Program
              </span>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-teal-400 shrink-0">
                  <CourseIcon name={course.icon} className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold font-space leading-tight">{course.title}</h2>
                  <p className="text-xs text-teal-400 font-medium mt-0.5">{course.category} Internship</p>
                </div>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{course.description}</p>
              <div className="border-t border-white/10 pt-5 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Key Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {course.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 bg-white/5 border border-white/15 rounded-lg text-xs font-mono text-teal-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-white/10 pt-5 mt-6 relative z-10 flex items-center gap-3 text-xs text-slate-400">
              <Award className="w-5 h-5 text-teal-400 shrink-0" />
              <span>Verifiable MSME Registered Certificate awarded on successful task completions.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
