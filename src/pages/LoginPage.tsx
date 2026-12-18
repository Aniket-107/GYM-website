import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react'
import { AuthShell } from '../components/auth/AuthShell'
import { useAuth } from '../context/useAuth'

interface LocationState {
  from?: string
  prefillEmail?: string
  resetSuccess?: boolean
}

export default function LoginPage() {
  const location = useLocation()
  const state = (location.state as LocationState | null) ?? null

  const {
    isAuthenticated,
    isAuthorizedMember,
    authLoading,
    membershipLoading,
    accessStatus,
    accessError,
    user,
    signInWithPassword,
    refreshMemberData,
    logout,
  } = useAuth()

  const [email, setEmail] = useState(state?.prefillEmail ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const redirectTarget = state?.from && state.from.startsWith('/') ? state.from : '/member'

  if (!authLoading && !membershipLoading && isAuthenticated && isAuthorizedMember) {
    return <Navigate to={redirectTarget} replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const result = await signInWithPassword(email, password)
      if (!result.ok) {
        setError(result.error ?? 'Unable to sign in.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Loading state while restoring session or verifying membership in Supabase
  if (authLoading || (isAuthenticated && membershipLoading)) {
    return (
      <AuthShell
        badge="Verifying"
        title="Welcome Back"
        subtitle="Checking your Diamond Pro Gym session and active membership status..."
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Loader2 size={32} className="animate-spin text-[#e60000]" />
          <p className="mt-4 text-sm font-semibold text-[#111111]">
            Verifying your membership credentials...
          </p>
        </div>
      </AuthShell>
    )
  }

  // Authenticated in Supabase Auth, but membership is expired/paused/removed/missing
  if (isAuthenticated && !isAuthorizedMember) {
    return (
      <AuthShell
        badge="Access Restricted"
        title="Membership Required"
        subtitle={`Signed in as ${user?.email ?? 'member'}`}
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 border-2 border-[#111111] bg-[#e60000]/10 p-4 text-sm text-[#111111]">
            <ShieldAlert size={20} className="mt-0.5 shrink-0 text-[#e60000]" />
            <div>
              <p className="font-bold uppercase tracking-wider text-xs text-[#e60000]">
                Status: {accessStatus.replace(/_/g, ' ')}
              </p>
              <p className="mt-1 font-medium leading-relaxed">
                {accessError ?? 'Your membership could not be verified for dashboard access.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {accessStatus === 'expired' || accessStatus === 'no_membership' ? (
              <Link
                to="/#pricing"
                className="flex w-full items-center justify-center gap-2 border-2 border-[#111111] bg-[#e60000] py-3 text-xs font-bold uppercase tracking-widest text-white shadow-[4px_4px_0px_0px_#111111] hover:bg-[#b30000]"
              >
                View Membership Plans
                <ArrowRight size={15} />
              </Link>
            ) : null}

            {accessStatus === 'no_member_record' ? (
              <Link
                to="/activate-account"
                className="flex w-full items-center justify-center gap-2 border-2 border-[#111111] bg-[#ffb703] py-3 text-xs font-bold uppercase tracking-widest text-[#111111] shadow-[4px_4px_0px_0px_#111111] hover:bg-[#eab308]"
              >
                Go to Account Activation
                <ArrowRight size={15} />
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => void refreshMemberData()}
              className="flex w-full items-center justify-center gap-2 border-2 border-[#111111] bg-white py-3 text-xs font-bold uppercase tracking-widest text-[#111111] hover:bg-[#f4f4f4] cursor-pointer"
            >
              <RefreshCw size={14} />
              Re-check Membership Status
            </button>

            <button
              type="button"
              onClick={() => void logout()}
              className="w-full border-2 border-[#111111] bg-[#111111] py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#222222] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      badge="Member Login"
      title="Welcome Back"
      subtitle="Sign in with your registered email and password to access your Member Dashboard."
    >
      {state?.resetSuccess && (
        <div className="mb-5 border-2 border-[#111111] bg-[#ffb703] px-4 py-3 text-xs font-bold text-[#111111]">
          Password updated successfully. You can now sign in with your new password.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 border-2 border-[#111111] bg-[#e60000]/10 p-3.5 text-xs font-semibold text-[#111111]"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#e60000]" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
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
              className="w-full border-2 border-[#111111] bg-[#f4f4f4] py-2.5 pr-4 pl-10 text-sm font-medium text-[#111111] outline-none transition-colors focus:border-[#e60000] focus:bg-white"
            />
          </div>
        </label>

        <label className="block">
          <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
            Password
          </span>
          <div className="relative mt-1.5">
            <Lock
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#666666]"
            />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-[#111111] bg-[#f4f4f4] py-2.5 pr-11 pl-10 text-sm font-medium text-[#111111] outline-none transition-colors focus:border-[#e60000] focus:bg-white"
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

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-[#e60000] border-2 border-[#111111]"
            />
            Remember Me
          </label>

          <Link
            to="/forgot-password"
            className="text-xs font-bold uppercase tracking-wider text-[#e60000] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex w-full items-center justify-center gap-2 border-2 border-[#111111] bg-[#e60000] py-3 text-xs font-bold uppercase tracking-widest text-white shadow-[4px_4px_0px_0px_#111111] transition-all hover:bg-[#b30000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Signing In...
            </>
          ) : (
            <>
              Login to Member Dashboard
              <ArrowRight size={15} />
            </>
          )}
        </button>
      </form>

      {/* First-Time Activation Link */}
      <div className="mt-6 border-t-2 border-[#111111] pt-5 text-center">
        <p className="text-sm font-medium text-[#666666]">
          New member?{' '}
          <Link
            to="/activate-account"
            className="font-bold text-[#e60000] underline-offset-4 hover:underline"
          >
            Activate your account
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
