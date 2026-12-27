import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { KeyRound, Laptop, LogOut, Save, ShieldAlert, Trash2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { accountSecurityApi, type AccountOverview } from '@/services/accountSecurityApi'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/FormFields'
import { ConfirmDialog } from '@/components/ui/Modal'
import { ErrorState, LoadingState } from '@/components/ui/States'

export default function AccountPage() {
  const { updateUserLocal, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [overview, setOverview] = useState<AccountOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', mobileNumber: '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [delForm, setDelForm] = useState({ currentPassword: '', reason: '' })
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await accountSecurityApi.getOverview()
      setOverview(data)
      setProfileForm({
        firstName: data.profile.firstName,
        lastName: data.profile.lastName,
        mobileNumber: data.profile.mobileNumber ?? '',
      })
    } catch (err: any) {
      setError(err.message || 'Failed to load account settings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await accountSecurityApi.updateProfile(profileForm)
      updateUserLocal(updated)
      showToast('Profile updated', { variant: 'success' })
      await load()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast('Passwords do not match', { variant: 'warning' })
      return
    }
    setSaving(true)
    try {
      const res = await accountSecurityApi.updatePassword(pwForm)
      showToast(res.message, { variant: 'success' })
      await logout()
      navigate('/login')
    } catch (err: any) {
      showToast('Password change failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleRevokeSession = async (id: string) => {
    setSaving(true)
    try {
      await accountSecurityApi.revokeSession(id)
      showToast('Session revoked', { variant: 'success' })
      await load()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleRevokeOthers = async () => {
    setSaving(true)
    try {
      await accountSecurityApi.revokeOtherSessions()
      showToast('All other sessions revoked', { variant: 'success' })
      await load()
    } catch (err: any) {
      showToast('Failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleDeletionRequest = async () => {
    setSaving(true)
    try {
      const updated = await accountSecurityApi.requestDeletion(delForm)
      updateUserLocal(updated)
      setConfirmDeleteOpen(false)
      setDelForm({ currentPassword: '', reason: '' })
      showToast('Account deletion request recorded', { variant: 'success' })
      await load()
    } catch (err: any) {
      showToast('Request failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Account & Security | Mavrista Portal</title>
      </Helmet>

      <DashboardShell
        title="Account & Security Settings"
        subtitle="Manage your profile, password, active HTTP-only cookie sessions, login history, and account lifecycle"
      >
        {loading ? (
          <LoadingState label="Loading account overview..." />
        ) : error || !overview ? (
          <ErrorState message={error || 'Unable to load overview'} onRetry={load} />
        ) : (
          <div className="space-y-6 max-w-5xl">
            {/* Profile & Status */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>Profile Details</CardTitle>
                    <div className="flex gap-1.5">
                      <Badge variant={overview.profile.active !== false ? 'available' : 'danger'}>
                        {overview.profile.active !== false ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant={overview.profile.emailVerified ? 'success' : 'warning'}>
                        {overview.profile.emailVerified ? 'Verified' : 'Unverified'}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{overview.profile.email}</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="First Name *"
                        value={profileForm.firstName}
                        onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
                        required
                      />
                      <Input
                        label="Last Name *"
                        value={profileForm.lastName}
                        onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
                        required
                      />
                    </div>
                    <Input
                      label="Mobile Number"
                      value={profileForm.mobileNumber}
                      onChange={(e) => setProfileForm((p) => ({ ...p, mobileNumber: e.target.value }))}
                    />
                    <Button type="submit" size="sm" disabled={saving}>
                      <Save className="w-4 h-4" /> Save Profile
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Password Update */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-teal-600" />
                    <CardTitle>Update Password</CardTitle>
                  </div>
                  <CardDescription>
                    Updating your password revokes all active refresh sessions and requires re-authentication.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdatePassword} className="space-y-3">
                    <Input
                      label="Current Password *"
                      type="password"
                      value={pwForm.currentPassword}
                      onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                      required
                    />
                    <Input
                      label="New Password * (Min 8 chars)"
                      type="password"
                      minLength={8}
                      value={pwForm.newPassword}
                      onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                      required
                    />
                    <Input
                      label="Confirm New Password *"
                      type="password"
                      minLength={8}
                      value={pwForm.confirmPassword}
                      onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                      required
                    />
                    <Button type="submit" size="sm" disabled={saving}>
                      Update Password
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Active Sessions */}
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Laptop className="w-4 h-4 text-teal-600" />
                    <CardTitle>Active Sessions ({overview.activeSessions.length})</CardTitle>
                  </div>
                  <CardDescription>
                    Refresh sessions secured via HTTP-only cookies with automatic token rotation.
                  </CardDescription>
                </div>
                {overview.activeSessions.length > 1 && (
                  <Button size="sm" variant="outline" disabled={saving} onClick={handleRevokeOthers}>
                    <LogOut className="w-3.5 h-3.5" /> Sign Out Other Sessions
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-2.5">
                {overview.activeSessions.length === 0 ? (
                  <p className="text-sm text-slate-500">No active refresh sessions recorded.</p>
                ) : (
                  overview.activeSessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-mono font-semibold text-slate-900 dark:text-white">
                            IP: {sess.ipAddress || 'Unknown'}
                          </p>
                          {sess.current && <Badge variant="available">Current Session</Badge>}
                          {sess.rememberMe && <Badge variant="info">Remembered</Badge>}
                        </div>
                        <p className="text-xs text-slate-500 truncate">{sess.userAgent || 'Web Client'}</p>
                        <p className="text-[11px] text-slate-400">
                          Created {new Date(sess.createdAt).toLocaleString()} · Expires {new Date(sess.expiresAt).toLocaleDateString()}
                        </p>
                      </div>
                      {!sess.current && (
                        <Button size="sm" variant="outline" disabled={saving} onClick={() => handleRevokeSession(sess.id)}>
                          Revoke
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Login History */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Login History</CardTitle>
                <CardDescription>Audit log of recent sign-in attempts for your account.</CardDescription>
              </CardHeader>
              <CardContent>
                {overview.loginHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">No login activity recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
                        <tr>
                          <th className="py-2 pr-4">Result</th>
                          <th className="py-2 pr-4">IP Address</th>
                          <th className="py-2 pr-4">Details</th>
                          <th className="py-2">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {overview.loginHistory.map((h) => (
                          <tr key={h.id}>
                            <td className="py-2.5 pr-4">
                              <Badge variant={h.success ? 'success' : 'danger'}>
                                {h.success ? 'Success' : 'Failed'}
                              </Badge>
                            </td>
                            <td className="py-2.5 pr-4 font-mono">{h.ipAddress || '-'}</td>
                            <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">
                              {h.failureReason || h.userAgent || 'Authenticated login'}
                            </td>
                            <td className="py-2.5 text-slate-500">{new Date(h.createdAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Account Deletion Request */}
            <Card className="border-rose-200 dark:border-rose-900/50">
              <CardHeader>
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                  <ShieldAlert className="w-4 h-4" />
                  <CardTitle className="text-rose-700 dark:text-rose-300">Account Deletion Request</CardTitle>
                </div>
                <CardDescription>
                  Submit a formal deletion request for administrator review and anonymization.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {overview.profile.deletionRequestedAt ? (
                  <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-sm text-amber-900 dark:text-amber-200">
                    Deletion request submitted on{' '}
                    <strong>{new Date(overview.profile.deletionRequestedAt).toLocaleString()}</strong>. An administrator will process it shortly.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Input
                      label="Verify Current Password *"
                      type="password"
                      value={delForm.currentPassword}
                      onChange={(e) => setDelForm((d) => ({ ...d, currentPassword: e.target.value }))}
                    />
                    <Textarea
                      label="Reason (Optional)"
                      rows={2}
                      value={delForm.reason}
                      onChange={(e) => setDelForm((d) => ({ ...d, reason: e.target.value }))}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!delForm.currentPassword || saving}
                      onClick={() => setConfirmDeleteOpen(true)}
                      className="text-rose-600 border-rose-300 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" /> Request Account Deletion
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </DashboardShell>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeletionRequest}
        title="Submit Account Deletion Request?"
        description="This notifies platform administrators to deactivate and anonymize your account."
        confirmLabel="Submit Request"
        danger
        loading={saving}
      />
    </>
  )
}
