import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { COURSES } from '@/data/courses'
import {
  UserPlus, Mail, Lock, User, Phone, ArrowRight, AlertCircle, CheckCircle2,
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

export default function RegisterPage() {
  const { register, login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const courseSlug = searchParams.get('course')
  const course = courseSlug ? COURSES.find((c) => c.slug === courseSlug) : null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.')
      return
    }
    if (!termsAccepted) {
      setError('You must accept the Terms & Conditions to create an account.')
      return
    }

    setLoading(true)
    try {
      const res = await register({
        fullName,
        email,
        mobileNumber,
        password,
        confirmPassword,
        termsAccepted,
      })
      try {
        const loginRes = await login(email, password, true)
        if (loginRes.session) {
          navigate(course ? `/apply?course=${course.slug}` : '/student', { replace: true })
          return
        }
      } catch {
        // Fallback to manual login message if account already existed with a different password
      }
      setSuccessMessage(res.message || 'Account ready. Please sign in to access your Student Dashboard.')
    } catch (err: any) {
      setError(err.message || 'Registration failed.')
    } finally {
      setLoading(false)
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
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 mb-4">
              <UserPlus className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-space">
              {course ? 'Sign Up to Enroll' : 'Create Account'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {course
                ? `Create your student account for ${course.title}`
                : 'Create your student account for direct dashboard access'}
            </p>
          </div>

          {successMessage ? (
            <div className="mb-6 p-6 bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 rounded-xl text-teal-900 dark:text-teal-200 text-center flex flex-col items-center gap-3">
              <CheckCircle2 className="w-10 h-10 text-teal-600 dark:text-teal-400" />
              <h3 className="font-bold text-lg font-space">Account Ready</h3>
              <p className="text-sm leading-relaxed">{successMessage}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Link
                  to={course ? `/login?course=${course.slug}` : '/login'}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700"
                >
                  Go to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-5 p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-700 dark:text-rose-200 text-sm flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      id="fullName"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Priya Sharma"
                      className="block w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      Email *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        id="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@university.edu"
                        className="block w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="mobileNumber" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        type="tel"
                        id="mobileNumber"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="+91 9876543210"
                        className="block w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Password * (Min 8 characters)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      id="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create strong password"
                      className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      id="confirmPassword"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5"
                    required
                  />
                  <span>
                    I accept the{' '}
                    <Link to="/terms" target="_blank" className="text-teal-600 dark:text-teal-400 underline">
                      Terms &amp; Conditions
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" target="_blank" className="text-teal-600 dark:text-teal-400 underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer"
                >
                  {loading ? 'Creating Account...' : 'Sign Up'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Already have an account?{' '}
                  <Link
                    to={course ? `/login?course=${course.slug}` : '/login'}
                    className="font-semibold text-teal-600 dark:text-teal-400 hover:underline"
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </>
          )}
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
