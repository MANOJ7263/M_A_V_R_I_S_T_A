import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { AlertCircle, CheckCircle2, MailCheck } from 'lucide-react'
import { apiRequest } from '@/services/apiClient'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/FormFields'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const [token, setToken] = useState(searchParams.get('token') ?? '')
  const [email, setEmail] = useState('')
  const [verifiedMsg, setVerifiedMsg] = useState<string | null>(null)
  const [resendMsg, setResendMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const initial = searchParams.get('token')
    if (!initial) return
    setLoading(true)
    apiRequest<{ message: string }>('/auth/verify-email', {
      method: 'POST',
      skipAuth: true,
      retryOn401: false,
      body: JSON.stringify({ token: initial }),
    })
      .then((res) => setVerifiedMsg(res.message))
      .catch((err: any) => setError(err.message || 'Verification token invalid or expired.'))
      .finally(() => setLoading(false))
  }, [searchParams])

  const handleManualVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await apiRequest<{ message: string }>('/auth/verify-email', {
        method: 'POST',
        skipAuth: true,
        retryOn401: false,
        body: JSON.stringify({ token }),
      })
      setVerifiedMsg(res.message)
    } catch (err: any) {
      setError(err.message || 'Verification failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await apiRequest<{ message: string }>('/auth/resend-verification', {
        method: 'POST',
        skipAuth: true,
        retryOn401: false,
        body: JSON.stringify({ email }),
      })
      setResendMsg(res.message)
    } catch (err: any) {
      setError(err.message || 'Could not resend verification.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Verify Email | Mavrista Technologies</title>
      </Helmet>

      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 pt-32 pb-20 flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-3">
              <MailCheck className="w-5 h-5" />
            </div>
            <CardTitle>Account Email Verification</CardTitle>
            <CardDescription>
              Verify email ownership to activate your Mavrista account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {verifiedMsg ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3 text-sm">
                <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Verified</span>
                </div>
                <p>{verifiedMsg}</p>
                <Link to="/login" className="block">
                  <Button size="sm" className="w-full justify-center">
                    Proceed to Sign In
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                {error && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleManualVerify} className="space-y-3">
                  <Input
                    label="Verification Token *"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste verification token from your email"
                    required
                  />
                  <Button type="submit" size="sm" className="w-full justify-center" disabled={loading}>
                    {loading ? 'Verifying...' : 'Verify Account'}
                  </Button>
                </form>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Resend Verification Link
                  </p>
                  {resendMsg ? (
                    <p className="text-xs text-teal-700 dark:text-teal-300">{resendMsg}</p>
                  ) : (
                    <form onSubmit={handleResend} className="flex gap-2">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs"
                      />
                      <Button type="submit" size="sm" variant="outline" disabled={loading}>
                        Resend
                      </Button>
                    </form>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
