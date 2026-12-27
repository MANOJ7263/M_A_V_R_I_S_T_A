import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react'
import { apiRequest } from '@/services/apiClient'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/FormFields'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const [token, setToken] = useState(searchParams.get('token') ?? '')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [tokenValid, setTokenValid] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [doneMessage, setDoneMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const initial = searchParams.get('token')
    if (!initial) return
    apiRequest(`/auth/reset-password/validate?token=${encodeURIComponent(initial)}`, {
      skipAuth: true,
      retryOn401: false,
    })
      .then(() => setTokenValid(true))
      .catch((err: any) => {
        setTokenValid(false)
        setError(err.message || 'Reset link is invalid or expired.')
      })
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }
    setSubmitting(true)
    try {
      const res = await apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        skipAuth: true,
        retryOn401: false,
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      })
      setDoneMessage(res.message)
    } catch (err: any) {
      setError(err.message || 'Unable to reset password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Reset Password | Mavrista Technologies</title>
      </Helmet>

      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 pt-32 pb-20 flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <CardTitle>Set New Password</CardTitle>
            <CardDescription>
              Resetting your password immediately invalidates your reset token and signs out all existing sessions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {doneMessage ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3 text-sm">
                <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Password Updated</span>
                </div>
                <p className="text-slate-700 dark:text-slate-200">{doneMessage}</p>
                <Link to="/login" className="block pt-1">
                  <Button size="sm" className="w-full justify-center">
                    Sign In With New Password
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {tokenValid === false ? (
                  <Link to="/forgot-password" className="block">
                    <Button variant="outline" size="sm" className="w-full justify-center">
                      Request a New Reset Link
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Input
                      label="Reset Token *"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      required
                    />
                    <Input
                      label="New Password * (Min 8 chars)"
                      type="password"
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                    <Input
                      label="Confirm New Password *"
                      type="password"
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <Button type="submit" className="w-full justify-center" disabled={submitting}>
                      {submitting ? 'Updating...' : 'Update Password'}
                    </Button>
                  </>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
