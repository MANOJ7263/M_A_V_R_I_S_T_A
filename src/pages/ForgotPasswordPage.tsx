import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowLeft, CheckCircle2, KeyRound, Mail, Send } from 'lucide-react'
import { apiRequest } from '@/services/apiClient'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/FormFields'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sentMessage, setSentMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await apiRequest<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        skipAuth: true,
        retryOn401: false,
        body: JSON.stringify({ email }),
      })
      setSentMessage(res.message)
    } catch (err: any) {
      setError(err.message || 'Unable to process request.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Forgot Password | Mavrista Technologies</title>
      </Helmet>

      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 pt-32 pb-20 flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-3">
              <KeyRound className="w-5 h-5" />
            </div>
            <CardTitle>Password Recovery</CardTitle>
            <CardDescription>
              Enter your registered email address to receive a single-use password reset link (valid for 30 minutes).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sentMessage ? (
              <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-sm text-teal-900 dark:text-teal-200 space-y-3">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  <span>Reset Request Processed</span>
                </div>
                <p>{sentMessage}</p>
                <div className="pt-1 flex gap-3">
                  <Link to="/reset-password" className="text-xs font-semibold text-teal-700 dark:text-teal-300 underline">
                    Have a reset token? Enter it here
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && <p className="text-xs text-rose-600">{error}</p>}
                <Input
                  label="Registered Email *"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
                <Button type="submit" className="w-full justify-center" disabled={loading}>
                  <Send className="w-4 h-4" />
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </Button>
              </form>
            )}

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <Link to="/login" className="inline-flex items-center gap-1 hover:text-teal-600">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
              </Link>
              <Link to="/verify-email" className="inline-flex items-center gap-1 hover:text-teal-600">
                <Mail className="w-3.5 h-3.5" /> Verify Email
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
