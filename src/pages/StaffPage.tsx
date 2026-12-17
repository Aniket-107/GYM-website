import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react'
import { AccessDenied } from '../components/layout/AccessDenied'
import { useAuth } from '../context/useAuth'
import {
  useRemoveStaff,
  useSetStaffPassword,
  useStaff,
  useToggleStaffAccess,
} from '../data/hooks'
import type { StaffUser } from '../data/types'
import {
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorBanner,
  SkeletonCardList,
  useToast,
} from '../components/ui'

export function StaffPage() {
  const { activeRole } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const staffQuery = useStaff()
  const setPasswordMutation = useSetStaffPassword()
  const toggleAccessMutation = useToggleStaffAccess()
  const removeStaffMutation = useRemoveStaff()

  const [passwordTarget, setPasswordTarget] = useState<StaffUser | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordPopup, setPasswordPopup] = useState<{
    staffName: string
    temporaryPassword: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const [toggleTarget, setToggleTarget] = useState<StaffUser | null>(null)
  const [removeTarget, setRemoveTarget] = useState<StaffUser | null>(null)

  if (activeRole !== 'owner') {
    return <AccessDenied />
  }

  const staffList = staffQuery.data ?? []

  const openChangePasswordDialog = (user: StaffUser) => {
    setPasswordTarget(user)
    setNewPassword('')
    setShowNewPassword(false)
    setPasswordError(null)
  }

  const handleSavePassword = async (generateRandom: boolean) => {
    if (!passwordTarget) return
    const trimmed = newPassword.trim()
    if (!generateRandom) {
      if (trimmed.length < 8) {
        setPasswordError('Enter at least 8 characters, or click "Generate random password".')
        return
      }
      if (trimmed.length > 72) {
        setPasswordError('Password must be 72 characters or fewer.')
        return
      }
    }
    setPasswordError(null)

    try {
      const res = await setPasswordMutation.mutateAsync({
        staffId: passwordTarget.id,
        password: generateRandom ? undefined : trimmed,
      })
      setPasswordTarget(null)
      setCopied(false)
      setPasswordPopup(res)
      showToast({ title: `Password updated for ${res.staffName}`, tone: 'success' })
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Could not change password.')
    }
  }

  const handleConfirmToggleAccess = async () => {
    if (!toggleTarget) return
    const target = toggleTarget
    try {
      await toggleAccessMutation.mutateAsync(target.id)
      setToggleTarget(null)
      showToast({
        title: target.active
          ? `Blocked access for ${target.name}`
          : `Unblocked access for ${target.name}`,
        tone: 'default',
        onUndo: async () => {
          await toggleAccessMutation.mutateAsync(target.id)
          showToast({ title: `Restored previous state for ${target.name}`, tone: 'default' })
        },
      })
    } catch (err) {
      showToast({
        title: 'Could not update access',
        description: err instanceof Error ? err.message : 'Try again.',
        tone: 'error',
      })
    }
  }

  const handleConfirmRemoveStaff = async () => {
    if (!removeTarget) return
    const target = removeTarget
    try {
      await removeStaffMutation.mutateAsync(target.id)
      setRemoveTarget(null)
      showToast({
        title: `${target.name} removed from staff`,
        description: 'Their login is deleted. Past payment receipts keep their name.',
        tone: 'default',
      })
    } catch (err) {
      showToast({
        title: 'Could not remove staff',
        description: err instanceof Error ? err.message : 'Try again.',
        tone: 'error',
      })
    }
  }

  const handleCopy = async () => {
    if (!passwordPopup) return
    try {
      await navigator.clipboard.writeText(passwordPopup.temporaryPassword)
      setCopied(true)
      showToast({ title: 'Password copied', tone: 'success' })
    } catch {
      showToast({ title: 'Copy failed', tone: 'error' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
            Staff
          </h1>
          <p className="mt-1 text-base text-muted">
            Add, block, change passwords, or remove front-desk staff logins.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<UserPlus size={18} />}
          onClick={() => navigate('/staff/new')}
          className="w-full sm:w-auto"
        >
          Add staff
        </Button>
      </div>

      {staffQuery.isError ? (
        <ErrorBanner
          message={
            staffQuery.error instanceof Error ? staffQuery.error.message : 'Could not load staff.'
          }
          onRetry={() => void staffQuery.refetch()}
        />
      ) : staffQuery.isLoading ? (
        <SkeletonCardList rows={4} />
      ) : staffList.length === 0 ? (
        <EmptyState
          title="No staff yet"
          description="Add front-desk staff so they can help renew members."
          action={
            <Button
              variant="primary"
              icon={<UserPlus size={18} />}
              onClick={() => navigate('/staff/new')}
            >
              Add staff
            </Button>
          }
        />
      ) : (
        <Card padding="none">
          <ul className="divide-y divide-line">
            {staffList.map((user) => (
              <li
                key={user.id}
                className="p-4 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold text-ink">{user.name}</span>
                    <span className="inline-flex items-center gap-1 border border-ink bg-sand px-2 py-0.5 text-[13px] font-bold uppercase">
                      <ShieldCheck size={14} aria-hidden="true" />
                      {user.role === 'owner' ? 'Owner' : 'Staff'}
                    </span>
                    {!user.active ? (
                      <span className="border border-brand bg-brand-light/70 px-2 py-0.5 text-[13px] font-bold text-brand-dark">
                        Blocked
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[15px] text-muted break-words">
                    {user.phone} · {user.email} · Last updated: {user.lastActive}
                  </p>
                </div>

                {user.role === 'owner' ? (
                  <p className="text-[14px] font-semibold text-muted shrink-0">
                    Primary owner account
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<KeyRound size={16} />}
                      onClick={() => openChangePasswordDialog(user)}
                    >
                      Change password
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={user.active ? <UserX size={16} /> : <UserCheck size={16} />}
                      onClick={() => setToggleTarget(user)}
                    >
                      {user.active ? 'Block access' : 'Unblock access'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Trash2 size={16} />}
                      onClick={() => setRemoveTarget(user)}
                      className="text-brand-dark border-brand"
                    >
                      Remove staff
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Change Password Input Dialog */}
      <Dialog
        open={Boolean(passwordTarget)}
        onClose={() => setPasswordTarget(null)}
        title="Change staff password"
        subtitle={
          passwordTarget ? `Set a new login password for ${passwordTarget.name}.` : undefined
        }
        disableClose={setPasswordMutation.isPending}
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void handleSavePassword(false)
          }}
          className="space-y-4"
        >
          {passwordError ? (
            <div
              role="alert"
              className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark"
            >
              {passwordError}
            </div>
          ) : null}

          <div>
            <label htmlFor="change-staff-password" className="block mb-1.5 text-[15px] font-semibold text-ink">
              New password
            </label>
            <div className="relative flex items-stretch">
              <input
                id="change-staff-password"
                type={showNewPassword ? 'text' : 'password'}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full min-h-[44px] bg-white pl-3.5 pr-12 py-2 text-base text-ink placeholder:text-muted border-2 border-ink"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-0 bottom-0 w-[44px] inline-flex items-center justify-center text-ink hover:bg-sand cursor-pointer border-l border-line"
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={setPasswordMutation.isPending}
            >
              Save entered password
            </Button>
            <Button
              type="button"
              variant="secondary"
              fullWidth
              loading={setPasswordMutation.isPending}
              onClick={() => void handleSavePassword(true)}
            >
              Generate random password
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Saved / Temporary Password Result Dialog */}
      <Dialog
        open={Boolean(passwordPopup)}
        onClose={() => setPasswordPopup(null)}
        title="Password updated"
        subtitle={
          passwordPopup ? `Share this password once with ${passwordPopup.staffName}.` : undefined
        }
        maxWidthClass="max-w-md"
      >
        {passwordPopup ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-2 border-ink bg-sand px-4 py-3">
              <code className="font-mono text-xl font-extrabold tracking-wider text-ink break-all">
                {passwordPopup.temporaryPassword}
              </code>
              <Button
                variant="secondary"
                size="sm"
                icon={copied ? <Check size={16} /> : <Copy size={16} />}
                onClick={() => void handleCopy()}
              >
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <Button variant="primary" fullWidth onClick={() => setPasswordPopup(null)}>
              Done
            </Button>
          </div>
        ) : null}
      </Dialog>

      {/* Confirm Block / Unblock Access */}
      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={() => void handleConfirmToggleAccess()}
        loading={toggleAccessMutation.isPending}
        title={toggleTarget?.active ? 'Block staff access' : 'Unblock staff access'}
        message={
          toggleTarget?.active
            ? `Block ${toggleTarget.name}? They will be locked out of the desk app right away.`
            : `Restore access for ${toggleTarget?.name ?? ''}? They will be able to log in again.`
        }
        confirmLabel={toggleTarget?.active ? 'Block access' : 'Unblock access'}
        tone={toggleTarget?.active ? 'danger' : 'default'}
      />

      {/* Confirm Remove Staff */}
      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => void handleConfirmRemoveStaff()}
        loading={removeStaffMutation.isPending}
        title="Remove staff"
        message={
          removeTarget
            ? `Remove ${removeTarget.name} from staff? Their Supabase login will be permanently deleted. Past payment records showing their name are kept.`
            : ''
        }
        confirmLabel="Remove staff"
        cancelLabel="Keep staff"
        tone="danger"
      />
    </div>
  )
}
