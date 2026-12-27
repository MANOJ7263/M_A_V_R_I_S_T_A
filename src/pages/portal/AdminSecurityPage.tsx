import React, { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { CheckCircle2, LockOpen, Plus, ShieldCheck, Trash2, UserCog } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import {
  accountSecurityApi,
  type AdminUserItem,
  type AuditLogItem,
  type LoginHistoryItem,
  type RolePermissionSummary,
} from '@/services/accountSecurityApi'
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { Input } from '@/components/ui/FormFields'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/States'

type SecurityTab = 'users' | 'roles' | 'audit' | 'logins'

export default function AdminSecurityPage() {
  const { hasPermission } = useAuth()
  const { showToast } = useToast()

  const canManageUsers = hasPermission('USER_MANAGE')
  const canViewAudit = hasPermission('AUDIT_VIEW')

  const [tab, setTab] = useState<SecurityTab>(canManageUsers ? 'users' : 'audit')
  const [users, setUsers] = useState<AdminUserItem[]>([])
  const [roles, setRoles] = useState<RolePermissionSummary[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([])
  const [loginHistory, setLoginHistory] = useState<LoginHistoryItem[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')

  // Create User Modal
  const [createModal, setCreateModal] = useState(false)
  const [createForm, setCreateForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    mobileNumber: '',
    password: '',
    roleNames: ['ROLE_ADMIN'] as string[],
  })

  // Edit Roles Modal
  const [roleEditTarget, setRoleEditTarget] = useState<AdminUserItem | null>(null)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])

  // Deletion confirmation
  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const promises: Promise<any>[] = []
      if (canManageUsers) {
        promises.push(
          accountSecurityApi.listUsers({ search, role: roleFilter, size: 100 }).then((r) => setUsers(r.content)),
          accountSecurityApi.listRoles().then(setRoles)
        )
      }
      if (canViewAudit) {
        promises.push(
          accountSecurityApi.listAuditLogs(search).then((r) => setAuditLogs(r.content)),
          accountSecurityApi.listLoginHistory().then((r) => setLoginHistory(r.content))
        )
      }
      await Promise.all(promises)
    } catch (err: any) {
      setError(err.message || 'Failed to load RBAC & Security records.')
    } finally {
      setLoading(false)
    }
  }, [canManageUsers, canViewAudit, search, roleFilter])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (createForm.roleNames.length === 0) {
      showToast('Select at least one role', { variant: 'warning' })
      return
    }
    setSaving(true)
    try {
      await accountSecurityApi.createUser(createForm)
      showToast('Staff/User account created', { variant: 'success' })
      setCreateModal(false)
      setCreateForm({ email: '', firstName: '', lastName: '', mobileNumber: '', password: '', roleNames: ['ROLE_ADMIN'] })
      await loadData()
    } catch (err: any) {
      showToast('Create failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveRoles = async () => {
    if (!roleEditTarget || selectedRoles.length === 0) return
    setSaving(true)
    try {
      await accountSecurityApi.updateUserRoles(roleEditTarget.id, selectedRoles)
      showToast('Roles updated', { variant: 'success' })
      setRoleEditTarget(null)
      await loadData()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (u: AdminUserItem) => {
    setSaving(true)
    try {
      await accountSecurityApi.updateUserStatus(u.id, { active: !u.active })
      showToast(!u.active ? 'Account activated' : 'Account deactivated', { variant: 'success' })
      await loadData()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleUnlockOrVerify = async (u: AdminUserItem, unlock: boolean, verify: boolean) => {
    setSaving(true)
    try {
      await accountSecurityApi.updateUserStatus(u.id, {
        active: u.active,
        unlockAccount: unlock,
        verifyEmail: verify,
      })
      showToast('Account security status updated', { variant: 'success' })
      await loadData()
    } catch (err: any) {
      showToast('Update failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleProcessDeletion = async () => {
    if (!deleteTarget) return
    setSaving(true)
    try {
      await accountSecurityApi.processDeletion(deleteTarget.id)
      showToast('Account deactivated and anonymized', { variant: 'success' })
      setDeleteTarget(null)
      await loadData()
    } catch (err: any) {
      showToast('Process failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const userColumns: DataTableColumn<AdminUserItem>[] = [
    {
      key: 'user',
      header: 'User',
      sortable: true,
      sortValue: (r) => r.email,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">
            {r.firstName} {r.lastName}
          </p>
          <p className="text-xs text-slate-500">{r.email}{r.mobileNumber ? ` · ${r.mobileNumber}` : ''}</p>
        </div>
      ),
    },
    {
      key: 'roles',
      header: 'Roles',
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.roles.map((role) => (
            <Badge key={role} variant="info">
              {role.replace('ROLE_', '')}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Security Status',
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          <Badge variant={r.active ? 'available' : 'danger'}>{r.active ? 'Active' : 'Inactive'}</Badge>
          <Badge variant={r.emailVerified ? 'success' : 'warning'}>{r.emailVerified ? 'Verified' : 'Unverified'}</Badge>
          {r.lockedUntil && new Date(r.lockedUntil) > new Date() && <Badge variant="danger">Locked</Badge>}
          {r.deletionRequestedAt && <Badge variant="warning">Deletion Req</Badge>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setRoleEditTarget(r)
              setSelectedRoles(r.roles)
            }}
          >
            <UserCog className="w-3.5 h-3.5" /> Roles
          </Button>
          <Button size="sm" variant="outline" disabled={saving} onClick={() => handleToggleActive(r)}>
            {r.active ? 'Deactivate' : 'Activate'}
          </Button>
          {!r.emailVerified && (
            <Button size="sm" variant="ghost" disabled={saving} onClick={() => handleUnlockOrVerify(r, false, true)} title="Mark verified">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            </Button>
          )}
          {r.lockedUntil && new Date(r.lockedUntil) > new Date() && (
            <Button size="sm" variant="ghost" disabled={saving} onClick={() => handleUnlockOrVerify(r, true, false)} title="Unlock account">
              <LockOpen className="w-3.5 h-3.5 text-amber-500" />
            </Button>
          )}
          {r.deletionRequestedAt && r.active && (
            <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(r)} title="Process deletion request">
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  const auditColumns: DataTableColumn<AuditLogItem>[] = [
    { key: 'action', header: 'Action', render: (r) => <Badge variant="info">{r.action}</Badge> },
    { key: 'actor', header: 'Actor', render: (r) => <span className="text-xs font-mono">{r.actorEmail}</span> },
    { key: 'entity', header: 'Target', render: (r) => <span className="text-xs">{r.entityType} {r.entityId ? `(${r.entityId.slice(0, 8)})` : ''}</span> },
    { key: 'details', header: 'Details', render: (r) => <span className="text-xs text-slate-600 dark:text-slate-300">{r.details || '-'}</span> },
    { key: 'ip', header: 'IP', render: (r) => <span className="text-xs font-mono">{r.ipAddress || '-'}</span> },
    { key: 'time', header: 'Time', render: (r) => <span className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleString()}</span> },
  ]

  const loginColumns: DataTableColumn<LoginHistoryItem>[] = [
    { key: 'result', header: 'Result', render: (r) => <Badge variant={r.success ? 'success' : 'danger'}>{r.success ? 'Success' : 'Failed'}</Badge> },
    { key: 'email', header: 'Email Attempted', render: (r) => <span className="text-xs font-mono">{r.emailAttempted}</span> },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs text-slate-500">{r.failureReason || 'OK'}</span> },
    { key: 'ip', header: 'IP', render: (r) => <span className="text-xs font-mono">{r.ipAddress || '-'}</span> },
    { key: 'time', header: 'Time', render: (r) => <span className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleString()}</span> },
  ]

  return (
    <>
      <Helmet>
        <title>RBAC, Users & Audit Logs | Mavrista Portal</title>
      </Helmet>

      <DashboardShell
        title="RBAC, Users & Security Governance"
        subtitle="Manage user accounts, 9-role permission matrix, account lockouts, deletion requests, and security audit logs"
        actions={
          canManageUsers ? (
            <Button size="sm" onClick={() => setCreateModal(true)}>
              <Plus className="w-4 h-4" /> Create Staff / User
            </Button>
          ) : undefined
        }
      >
        <div className="flex flex-wrap gap-2 mb-6">
          {canManageUsers && (
            <>
              <button
                type="button"
                onClick={() => setTab('users')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                  tab === 'users' ? 'bg-teal-600 text-white' : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Users ({users.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('roles')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                  tab === 'roles' ? 'bg-teal-600 text-white' : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Roles &amp; Permissions ({roles.length})
              </button>
            </>
          )}
          {canViewAudit && (
            <>
              <button
                type="button"
                onClick={() => setTab('audit')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                  tab === 'audit' ? 'bg-teal-600 text-white' : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Audit Logs ({auditLogs.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('logins')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                  tab === 'logins' ? 'bg-teal-600 text-white' : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Login History ({loginHistory.length})
              </button>
            </>
          )}
        </div>

        {(tab === 'users' || tab === 'audit') && (
          <div className="grid sm:grid-cols-2 gap-3 mb-4 max-w-2xl">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === 'users' ? 'Search user email or name...' : 'Search audit actor or action...'}
              className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
            />
            {tab === 'users' && (
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-sm"
              >
                <option value="ALL">All Roles</option>
                {roles.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name.replace('ROLE_', '')}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <>
            {tab === 'users' && (
              <DataTable
                data={users}
                columns={userColumns}
                keyExtractor={(r) => r.id}
                loading={loading}
                emptyTitle="No matching users"
                emptyDescription="Adjust filters or create a new staff account."
              />
            )}

            {tab === 'roles' && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {roles.map((role) => (
                  <Card key={role.name}>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-teal-600" />
                        <CardTitle className="text-base">{role.name.replace('ROLE_', '').replace(/_/g, ' ')}</CardTitle>
                      </div>
                      <CardDescription className="font-mono text-[11px]">{role.name}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-1.5">
                      {role.permissions.length === 0 ? (
                        <span className="text-xs text-slate-500">Self-service student access</span>
                      ) : (
                        role.permissions.map((perm) => (
                          <Badge key={perm} variant="neutral">
                            {perm}
                          </Badge>
                        ))
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {tab === 'audit' && (
              <DataTable
                data={auditLogs}
                columns={auditColumns}
                keyExtractor={(r) => r.id}
                loading={loading}
                emptyTitle="No audit events"
                emptyDescription="Security-sensitive events appear here automatically."
              />
            )}

            {tab === 'logins' && (
              <DataTable
                data={loginHistory}
                columns={loginColumns}
                keyExtractor={(r) => r.id}
                loading={loading}
                emptyTitle="No login attempts recorded"
                emptyDescription="Login successes and lockouts appear here."
              />
            )}
          </>
        )}
      </DashboardShell>

      {/* Create Staff User Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create User / Staff Account">
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="First Name *"
              value={createForm.firstName}
              onChange={(e) => setCreateForm((f) => ({ ...f, firstName: e.target.value }))}
              required
            />
            <Input
              label="Last Name *"
              value={createForm.lastName}
              onChange={(e) => setCreateForm((f) => ({ ...f, lastName: e.target.value }))}
              required
            />
          </div>
          <Input
            label="Email *"
            type="email"
            value={createForm.email}
            onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
            required
          />
          <Input
            label="Mobile Number"
            value={createForm.mobileNumber}
            onChange={(e) => setCreateForm((f) => ({ ...f, mobileNumber: e.target.value }))}
          />
          <Input
            label="Initial Password * (Min 8 chars)"
            type="password"
            minLength={8}
            value={createForm.password}
            onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
            required
          />
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Assign Roles *
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {roles.map((r) => (
                <label key={r.name} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createForm.roleNames.includes(r.name)}
                    onChange={(e) =>
                      setCreateForm((f) => ({
                        ...f,
                        roleNames: e.target.checked
                          ? [...f.roleNames, r.name]
                          : f.roleNames.filter((n) => n !== r.name),
                      }))
                    }
                  />
                  <span>{r.name.replace('ROLE_', '')}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Roles Modal */}
      <Modal
        open={Boolean(roleEditTarget)}
        onClose={() => setRoleEditTarget(null)}
        title={roleEditTarget ? `Assign Roles: ${roleEditTarget.email}` : 'Assign Roles'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 text-sm">
            {roles.map((r) => (
              <label key={r.name} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedRoles.includes(r.name)}
                  onChange={(e) =>
                    setSelectedRoles((prev) =>
                      e.target.checked ? [...prev, r.name] : prev.filter((n) => n !== r.name)
                    )
                  }
                />
                <span>{r.name.replace('ROLE_', '')}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setRoleEditTarget(null)}>
              Cancel
            </Button>
            <Button type="button" size="sm" disabled={selectedRoles.length === 0 || saving} onClick={handleSaveRoles}>
              Save Roles
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleProcessDeletion}
        title="Process Account Deletion?"
        description={`Deactivate and anonymize PII for ${deleteTarget?.email}? All sessions will be revoked immediately.`}
        confirmLabel="Anonymize & Deactivate"
        danger
        loading={saving}
      />
    </>
  )
}
