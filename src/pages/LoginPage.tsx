import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { Button, Card, Input } from '../components/ui'

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const { isAuthenticated, loading, authNotice, clearAuthNotice, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
    },
  })

  if (!loading && isAuthenticated) {
    const fromPath = (location.state as { from?: string } | null)?.from ?? '/'
    return <Navigate to={fromPath} replace />
  }

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null)
    clearAuthNotice()
    try {
      await signIn(values.email, values.password)
      const fromPath = (location.state as { from?: string } | null)?.from ?? '/'
      navigate(fromPath, { replace: true })
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'That email and password did not work.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card padding="lg" className="shadow-[6px_6px_0px_0px_#e60000]">
          <div className="flex items-center gap-3 pb-4 border-b-2 border-ink">
            <img
              src="/logo.png"
              alt="Diamond Pro Gym logo"
              className="h-10 w-10 object-contain bg-black p-1 border border-ink"
            />
            <div>
              <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink leading-none">
                Diamond Pro Gym
              </p>
              <p className="text-[13px] font-semibold uppercase tracking-wider text-muted mt-0.5">
                Reception Desk
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="mt-5 space-y-4" noValidate>
            {authError || authNotice ? (
              <div
                role="alert"
                className="border-2 border-brand bg-brand-light/70 p-3 text-[15px] font-semibold text-brand-dark"
              >
                {authError ?? authNotice}
              </div>
            ) : null}

            <Input
              label="Email"
              type="email"
              inputMode="email"
              placeholder="you@diamondprogym.in"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              <label htmlFor="staff-password" className="block mb-1.5 text-[15px] font-semibold text-ink">
                Password
              </label>
              <div className="relative flex items-stretch">
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  className="w-full min-h-[44px] bg-white pl-3.5 pr-12 py-2 text-base text-ink placeholder:text-muted border-2 border-ink"
                  {...register('password')}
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
              {errors.password?.message ? (
                <p role="alert" className="mt-1.5 text-[14px] font-semibold text-brand-dark">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div className="pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={loading}
                loading={isSubmitting}
                icon={<LogIn size={18} />}
              >
                {loading ? 'Checking session...' : isSubmitting ? 'Signing in...' : 'Log in'}
              </Button>
            </div>
          </form>

          <p className="mt-5 pt-4 border-t border-line text-[14px] text-muted text-center">
            Only for gym staff and owner
          </p>
        </Card>
      </div>
    </div>
  )
}
