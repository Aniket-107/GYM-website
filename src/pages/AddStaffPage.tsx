import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, CheckCircle2, Copy, Eye, EyeOff, KeyRound, UserPlus, Users } from 'lucide-react'
import { AccessDenied } from '../components/layout/AccessDenied'
import { useAuth } from '../context/useAuth'
import { useAddStaff } from '../data/hooks'
import { extractPhoneDigits } from '../lib/format'
import { Button, Card, Input, useToast } from '../components/ui'

export function AddStaffPage() {
  const { activeRole } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const addStaffMutation = useAddStaff()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [createdStaff, setCreatedStaff] = useState<{
    name: string
    phone: string
    email: string
    temporaryPassword: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  if (activeRole !== 'owner') {
    return <AccessDenied />
  }

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) {
      setFormError('Enter their full name (at least 2 letters).')
      return
    }
    if (extractPhoneDigits(phone).length !== 10) {
      setFormError('Enter a valid 10-digit mobile number.')
      return
    }
    if (!email.includes('@')) {
      setFormError('Enter a valid email address.')
      return
    }
    const trimmedPassword = password.trim()
    if (trimmedPassword.length > 0 && trimmedPassword.length < 8) {
      setFormError('Password must be at least 8 characters, or leave blank to auto-generate.')
      return
    }
    setFormError(null)

    try {
      const res = await addStaffMutation.mutateAsync({
        name,
        phone,
        email,
        password: trimmedPassword || undefined,
      })
      setCreatedStaff({
        name: res.staff.name,
        phone: res.staff.phone,
        email: res.staff.email,
        temporaryPassword: res.temporaryPassword,
      })
      setCopied(false)
      showToast({ title: `${res.staff.name} added to staff`, tone: 'success' })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not add staff.')
    }
  }

  const handleCopy = async () => {
    if (!createdStaff) return
    try {
      await navigator.clipboard.writeText(createdStaff.temporaryPassword)
      setCopied(true)
      showToast({ title: 'Password copied', tone: 'success' })
    } catch {
      showToast({ title: 'Copy failed', tone: 'error' })
    }
  }

  const handleAddAnother = () => {
    setCreatedStaff(null)
    setName('')
    setPhone('')
    setEmail('')
    setPassword('')
    setShowPassword(false)
    setFormError(null)
    setCopied(false)
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <Link
          to="/staff"
          className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-ink hover:text-brand"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back to staff</span>
        </Link>
      </div>

      <div>
        <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
          {createdStaff ? 'Staff added' : 'Add staff'}
        </h1>
        <p className="mt-1 text-base text-muted">
          {createdStaff
            ? `${createdStaff.name} was added to your gym staff.`
            : 'Creates a front-desk login with Staff permissions.'}
        </p>
      </div>

      {createdStaff ? (
        <Card padding="lg" className="space-y-5">
          <div className="border-2 border-[#166534] bg-[#dcfce7] p-4 flex items-start gap-3">
            <CheckCircle2 size={24} className="text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-lg font-bold text-[#14532d]">
                {createdStaff.name} successfully added
              </p>
              <p className="text-[15px] text-[#14532d]">
                Staff account is active · {createdStaff.phone} · {createdStaff.email}
              </p>
            </div>
          </div>

          <div className="border border-line bg-bg p-4">
            <div className="flex items-center gap-2 text-ink font-bold text-[15px]">
              <KeyRound size={17} aria-hidden="true" />
              <span>Login password (shown once)</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-white px-4 py-2.5">
              <code className="font-mono text-lg sm:text-xl font-extrabold tracking-wider text-ink break-all">
                {createdStaff.temporaryPassword}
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
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
            <Button
              variant="primary"
              size="lg"
              icon={<UserPlus size={18} />}
              onClick={handleAddAnother}
            >
              Add another staff
            </Button>
            <Button
              variant="secondary"
              icon={<Users size={17} />}
              onClick={() => navigate('/staff')}
            >
              View all staff
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              Go to Today
            </Button>
          </div>
        </Card>
      ) : (
        <Card padding="lg">
          <form onSubmit={(e) => void handleAddStaff(e)} className="space-y-4">
            {formError ? (
              <div
                role="alert"
                className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark"
              >
                {formError}
              </div>
            ) : null}

            <Input
              label="Full name"
              placeholder="e.g. Priya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone number"
                type="tel"
                inputMode="tel"
                placeholder="+91 98201 55555"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label="Email address"
                type="email"
                inputMode="email"
                placeholder="priya@diamondprogym.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="new-staff-password" className="block mb-1.5 text-[15px] font-semibold text-ink">
                Initial password (optional)
              </label>
              <div className="relative flex items-stretch">
                <input
                  id="new-staff-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 8 chars, or leave blank to auto-generate"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[44px] bg-white pl-3.5 pr-12 py-2 text-base text-ink placeholder:text-muted border-2 border-ink"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0 top-0 bottom-0 w-[44px] inline-flex items-center justify-center text-ink hover:bg-sand cursor-pointer border-l border-line"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <p className="text-[14px] text-muted">
              New logins are created with Staff (front desk) permissions. Only the single owner account has owner privileges.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={addStaffMutation.isPending}
                icon={<UserPlus size={18} />}
              >
                Add staff
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate('/staff')}
                disabled={addStaffMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
