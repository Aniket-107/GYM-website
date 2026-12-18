import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { AuthShell } from '../components/auth/AuthShell'
import { useAuth } from '../context/useAuth'
import { validatePasswordStrength } from '../lib/passwordValidation'
import { cn } from '../lib/cn'

export default function ActivateAccountPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const prefillEmail = (location.state as { prefillEmail?: string } | null)?.prefillEmail ?? ''

  const {
    isAuthenticated,
    isAuthorizedMember,
    authLoading,
    membershipLoading,
    checkActivationEligibility,
    completeAccountActivation,
  } = useAuth()

  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState(prefillEmail)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [infoMessage, setInfoMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (authLoading || (isAuthenticated && membershipLoading)) {
    return (
      <AuthShell
        badge="Checking"
        title="Activate Account"
        subtitle="Checking your Diamond Pro Gym session..."
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Loader2 size={32} className="animate-spin text-[#e60000]" />
          <p className="mt-4 text-sm font-semibold text-[#111111]">Loading...</p>
        </div>
      </AuthShell>
    )
  }

  if (isAuthenticated && isAuthorizedMember) {
    return <Navigate to="/member" replace />
  }

  const passwordChecks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'One uppercase letter', pass: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', pass: /[a-z]/.test(password) },
    { label: 'One number', pass: /[0-9]/.test(password) },
  ]

  const handleCheckEligibility = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setInfoMessage(null)

    if (!email.trim()) {
      setError('Please enter your registered email address.')
      return
    }

    setSubmitting(true)
    try {
      const result = await checkActivationEligibility(email)
      if (!result.ok) {
        setError(result.error ?? 'Unable to verify membership eligibility.')
        return
      }

      setInfoMessage(
        result.message ?? 'Membership verified. Create a password below to activate your account.',
      )
      setStep(2)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCompleteActivation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const strengthError = validatePasswordStrength(password)
    if (strengthError) {
      setError(strengthError)
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const result = await completeAccountActivation({
        email,
        password,
      })

      if (!result.ok) {
        setError(result.error ?? 'Unable to activate your account.')
        return
      }

      navigate('/member', { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      badge="First-Time Setup"
      title="Activate Account"
      subtitle="Verify your registered membership email and set your Member Portal password."
    >
      {/* 2-Step Progress Indicator */}
      <div className="mb-5 grid grid-cols-2 gap-2">
        <div
          className={cn(
            'border-2 border-[#111111] px-3 py-2 text-center',
            step === 1 ? 'bg-[#e60000] text-white' : 'bg-[#ffb703] text-[#111111]',
          )}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest">Step 1</p>
          <p className="mt-0.5 text-xs font-bold">Check Membership</p>
        </div>
        <div
          className={cn(
            'border-2 border-[#111111] px-3 py-2 text-center',
            step === 2 ? 'bg-[#e60000] text-white' : 'bg-[#f4f4f4] text-[#666666]',
          )}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest">Step 2</p>
          <p className="mt-0.5 text-xs font-bold">Set Password</p>
        </div>
      </div>

      <div className="mb-5 flex items-start gap-2.5 border-2 border-[#111111] bg-[#ffb703]/25 p-3.5 text-xs text-[#111111]">
        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#e60000]" />
        <p className="leading-relaxed">
          Enter the email registered with your active Diamond Pro Gym membership to activate your
          Member Portal login.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 border-2 border-[#111111] bg-[#e60000]/10 p-3.5 text-xs font-semibold text-[#111111]"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#e60000]" />
          <span>{error}</span>
        </div>
      )}

      {infoMessage && (
        <div className="mb-5 flex items-start gap-2 border-2 border-[#111111] bg-[#ffb703] p-3.5 text-xs font-bold text-[#111111]">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          <span>{infoMessage}</span>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleCheckEligibility} className="space-y-4">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
              Registered Email Address
            </span>
            <div className="relative mt-1.5">
              <Mail
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#666666]"
              />
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="Enter the email registered with your membership"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border-2 border-[#111111] bg-[#f4f4f4] py-2.5 pr-4 pl-10 text-sm font-medium text-[#111111] outline-none focus:border-[#e60000] focus:bg-white"
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 border-2 border-[#111111] bg-[#e60000] py-3 text-xs font-bold uppercase tracking-widest text-white shadow-[4px_4px_0px_0px_#111111] hover:bg-[#b30000] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Checking Membership...
              </>
            ) : (
              <>
                Continue to Set Password
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleCompleteActivation} className="space-y-4">
          <div className="flex items-center justify-between gap-2 border border-[#cccccc] bg-[#f4f4f4] px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-[#111111] truncate">{email.trim()}</span>
            <button
              type="button"
              onClick={() => {
                setError(null)
                setInfoMessage(null)
                setPassword('')
                setConfirmPassword('')
                setStep(1)
              }}
              className="shrink-0 font-bold uppercase tracking-wider text-[#e60000] hover:underline cursor-pointer"
            >
              Change Email
            </button>
          </div>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
              New Password
            </span>
            <div className="relative mt-1.5">
              <Lock
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#666666]"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-2 border-[#111111] bg-[#f4f4f4] py-2.5 pr-11 pl-10 text-sm font-medium text-[#111111] outline-none focus:border-[#e60000] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#666666] hover:text-[#111111] cursor-pointer"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
              Confirm Password
            </span>
            <div className="relative mt-1.5">
              <Lock
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#666666]"
              />
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border-2 border-[#111111] bg-[#f4f4f4] py-2.5 pr-11 pl-10 text-sm font-medium text-[#111111] outline-none focus:border-[#e60000] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#666666] hover:text-[#111111] cursor-pointer"
              >
                {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          <ul className="grid grid-cols-2 gap-2 border border-[#cccccc] bg-[#f4f4f4] p-3 text-[11px]">
            {passwordChecks.map((rule) => (
              <li
                key={rule.label}
                className={cn(
                  'flex items-center gap-1.5 font-semibold',
                  rule.pass ? 'text-[#111111]' : 'text-[#666666]',
                )}
              >
                <CheckCircle2
                  size={13}
                  className={rule.pass ? 'text-[#e60000]' : 'text-[#cccccc]'}
                />
                {rule.label}
              </li>
            ))}
          </ul>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 border-2 border-[#111111] bg-[#e60000] py-3 text-xs font-bold uppercase tracking-widest text-white shadow-[4px_4px_0px_0px_#111111] hover:bg-[#b30000] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Activating Account...
              </>
            ) : (
              <>
                Set Password &amp; Activate Account
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      )}

      <div className="mt-6 border-t-2 border-[#111111] pt-5 text-center">
        <p className="text-sm font-medium text-[#666666]">
          Already activated?{' '}
          <Link to="/login" className="font-bold text-[#e60000] hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
