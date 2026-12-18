import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { checkPasswordResetEligibility, resetMemberPassword } = useAuth()

  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [infoMessage, setInfoMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const passwordChecks = [
    { label: 'At least 8 characters', pass: newPassword.length >= 8 },
    { label: 'One uppercase letter', pass: /[A-Z]/.test(newPassword) },
    { label: 'One lowercase letter', pass: /[a-z]/.test(newPassword) },
    { label: 'One number', pass: /[0-9]/.test(newPassword) },
  ]

  const handleVerifyEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setInfoMessage(null)

    if (!email.trim()) {
      setError('Please enter your registered email address.')
      return
    }

    setSubmitting(true)
    try {
      const result = await checkPasswordResetEligibility(email)
      if (!result.ok) {
        setError(result.error ?? 'Unable to verify your member account.')
        return
      }

      setInfoMessage(result.message ?? 'Account verified. Enter your new password below.')
      setStep(2)
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const strengthError = validatePasswordStrength(newPassword)
    if (strengthError) {
      setError(strengthError)
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const result = await resetMemberPassword({
        email,
        password: newPassword,
      })

      if (!result.ok) {
        setError(result.error ?? 'Unable to update password.')
        return
      }

      navigate('/login', {
        replace: true,
        state: { resetSuccess: true, prefillEmail: email.trim() },
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      badge="Password Reset"
      title={step === 2 ? 'Set New Password' : 'Forgot Password'}
      subtitle={
        step === 2
          ? 'Your member account was verified. Choose a new password below.'
          : 'Enter your registered email address to verify your account and reset your password.'
      }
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
          <p className="mt-0.5 text-xs font-bold">Verify Email</p>
        </div>
        <div
          className={cn(
            'border-2 border-[#111111] px-3 py-2 text-center',
            step === 2 ? 'bg-[#e60000] text-white' : 'bg-[#f4f4f4] text-[#666666]',
          )}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest">Step 2</p>
          <p className="mt-0.5 text-xs font-bold">Set New Password</p>
        </div>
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

      {step === 2 ? (
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div className="flex items-center gap-2 border-2 border-[#111111] bg-[#ffb703]/30 px-4 py-3 text-xs font-bold text-[#111111]">
            <ShieldCheck size={18} className="shrink-0 text-[#e60000]" />
            <span>{infoMessage ?? 'Account verified. Enter your new member portal password.'}</span>
          </div>

          <div className="flex items-center justify-between gap-2 border border-[#cccccc] bg-[#f4f4f4] px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-[#111111] truncate">{email.trim()}</span>
            <button
              type="button"
              onClick={() => {
                setError(null)
                setInfoMessage(null)
                setNewPassword('')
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
                placeholder="At least 8 characters with A-z and 0-9"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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
              Confirm New Password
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
                placeholder="Re-enter your new password"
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
                Updating Password...
              </>
            ) : (
              <>
                Update Password &amp; Return to Login
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyEmail} className="space-y-4">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
              Registered Email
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
                placeholder="member@example.com"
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
                Checking Account...
              </>
            ) : (
              <>
                Continue to Reset Password
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      )}

      <div className="mt-6 border-t-2 border-[#111111] pt-5 text-center">
        <p className="text-sm font-medium text-[#666666]">
          Remembered your password?{' '}
          <Link to="/login" className="font-bold text-[#e60000] hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
