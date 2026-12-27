import React, { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import { Link, useLocation } from 'react-router-dom'
import { ShieldAlert, ArrowRight } from 'lucide-react'

interface GuestTimerContextType {
  timeLeft: number
  isExpired: boolean
}

const GuestTimerContext = createContext<GuestTimerContextType | undefined>(undefined)

const TIMER_DURATION_SEC = 300 // 5 minutes

export function GuestTimerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATION_SEC)
  const [isExpired, setIsExpired] = useState(false)

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'

  useEffect(() => {
    // If user is logged in, timer is not applicable
    if (user) {
      setIsExpired(false)
      setTimeLeft(TIMER_DURATION_SEC)
      sessionStorage.removeItem('mavrista_guest_start')
      return
    }

    // Initialize or read start time
    let startTimestampStr = sessionStorage.getItem('mavrista_guest_start')
    if (!startTimestampStr) {
      startTimestampStr = Date.now().toString()
      sessionStorage.setItem('mavrista_guest_start', startTimestampStr)
    }

    const startTimestamp = parseInt(startTimestampStr, 10)

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - startTimestamp) / 1000)
      const remaining = Math.max(0, TIMER_DURATION_SEC - elapsed)
      setTimeLeft(remaining)

      if (remaining <= 0) {
        setIsExpired(true)
      }
    }

    // Update immediately and start interval
    updateTimer()
    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)
  }, [user])

  return (
    <GuestTimerContext.Provider value={{ timeLeft, isExpired }}>
      {children}
      {isExpired && !isAuthPage && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-white border border-slate-100 max-w-md w-full rounded-2xl p-8 shadow-2xl text-center relative overflow-hidden">
            {/* Design accents */}
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-teal-500 to-emerald-600" />
            
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-teal-50 text-teal-600 mb-6">
              <ShieldAlert className="w-8 h-8" />
            </div>
            
            <h2 className="text-2xl font-bold text-slate-900 mb-3 font-space">
              Time to Join Mavrista!
            </h2>
            <p className="text-slate-600 mb-8 text-sm leading-relaxed font-sans">
              You've enjoyed your 5-minute guest preview of Mavrista Technologies. To continue exploring courses, applying for free internships, and earning verified certificates, please create your account.
            </p>

            <div className="flex flex-col gap-3">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md transition-all duration-200"
              >
                Sign Up Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center w-full px-5 py-3 rounded-lg text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Already have an account? Sign In
              </Link>
            </div>
          </div>
        </div>
      )}
    </GuestTimerContext.Provider>
  )
}

export function useGuestTimer() {
  const context = useContext(GuestTimerContext)
  if (context === undefined) {
    throw new Error('useGuestTimer must be used within a GuestTimerProvider')
  }
  return context
}
