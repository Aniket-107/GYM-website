import { useCallback, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabaseClient'
import type {
  MembershipAccessStatus,
  SupabaseMemberRow,
  SupabaseMembershipRow,
  SupabasePaymentRow,
  SupabasePlanRow,
} from '../types/supabaseMember'
import {
  AuthContext,
  type AuthActionResult,
  type CompleteActivationInput,
  type ResetPasswordInput,
} from './useAuth'

function getTodayDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function isDateExpired(endDate: string): boolean {
  const datePrefix = endDate.slice(0, 10)
  if (/^\d{4}-\d{2}-\d{2}$/.test(datePrefix)) {
    return datePrefix < getTodayDateString()
  }
  const parsed = new Date(endDate)
  if (Number.isNaN(parsed.getTime())) return true
  return parsed.getTime() < Date.now()
}

function formatReadableDate(dateStr: string): string {
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function normalizePlan(plan: SupabaseMembershipRow['plan']): SupabasePlanRow | null {
  if (!plan) return null
  if (Array.isArray(plan)) return plan[0] ?? null
  return plan
}

function mapAuthErrorMessage(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password. Please verify your credentials and try again.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in.'
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Network error: Unable to reach Diamond Pro Gym authentication services. Please check your connection.'
  }
  return message
}

async function extractEdgeFunctionError(error: {
  message?: string
  context?: unknown
}): Promise<string> {
  if (error.context && typeof error.context === 'object' && 'json' in error.context) {
    try {
      const response = error.context as Response
      const body = (await response.clone().json()) as { error?: string; message?: string }
      if (typeof body?.error === 'string' && body.error.trim()) {
        return body.error
      }
      if (typeof body?.message === 'string' && body.message.trim()) {
        return body.message
      }
    } catch {
      // Ignore JSON parse errors and fall back to error.message
    }
  }
  return mapAuthErrorMessage(error.message || 'Edge Function request failed.')
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [membershipLoading, setMembershipLoading] = useState(false)

  const [memberRecord, setMemberRecord] = useState<SupabaseMemberRow | null>(null)
  const [membershipRecord, setMembershipRecord] = useState<SupabaseMembershipRow | null>(null)
  const [paymentRows, setPaymentRows] = useState<SupabasePaymentRow[]>([])
  const [paymentsLoading, setPaymentsLoading] = useState(false)
  const [paymentsError, setPaymentsError] = useState<string | null>(null)
  const [accessStatus, setAccessStatus] = useState<MembershipAccessStatus>('unauthenticated')
  const [accessError, setAccessError] = useState<string | null>(null)

  const clearMemberState = useCallback(() => {
    setMemberRecord(null)
    setMembershipRecord(null)
    setPaymentRows([])
    setPaymentsLoading(false)
    setPaymentsError(null)
    setMembershipLoading(false)
    setAccessStatus('unauthenticated')
    setAccessError(null)
  }, [])

  const loadMemberAndMembership = useCallback(async (userId: string) => {
    setMembershipLoading(true)
    setPaymentsLoading(true)
    setPaymentsError(null)
    setAccessStatus('loading')
    setAccessError(null)

    try {
      const { data: memberRow, error: memberError } = await supabase
        .from('members')
        .select('id, auth_user_id, name, email, phone, is_paused, is_removed, joined_at, created_at')
        .eq('auth_user_id', userId)
        .maybeSingle<SupabaseMemberRow>()

      if (memberError) {
        setMemberRecord(null)
        setMembershipRecord(null)
        setPaymentRows([])
        setAccessStatus('error')
        setAccessError(`Unable to verify member profile: ${memberError.message}`)
        return
      }

      if (!memberRow) {
        setMemberRecord(null)
        setMembershipRecord(null)
        setPaymentRows([])
        setAccessStatus('no_member_record')
        setAccessError(
          'No Diamond Pro Gym member record is linked to this login. If you recently purchased a membership, please activate your account first.',
        )
        return
      }

      setMemberRecord(memberRow)

      if (memberRow.is_removed) {
        setMembershipRecord(null)
        setPaymentRows([])
        setAccessStatus('removed')
        setAccessError(
          'This membership account has been removed or closed. Please contact Diamond Pro Gym support.',
        )
        return
      }

      if (memberRow.is_paused) {
        setMembershipRecord(null)
        setPaymentRows([])
        setAccessStatus('paused')
        setAccessError(
          'Your membership is currently paused. Please contact the gym front desk to resume access.',
        )
        return
      }

      const [membershipRes, paymentsRes] = await Promise.all([
        supabase
          .from('memberships')
          .select(
            'id, member_id, plan_id, plan_name, price_paid, start_date, end_date, created_at, plan:plans(id, name, price, duration_days, period_label, features, active, featured, created_at, updated_at)',
          )
          .eq('member_id', memberRow.id)
          .order('end_date', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle<SupabaseMembershipRow>(),
        supabase
          .from('payments')
          .select(
            'id, member_id, membership_id, plan_name, amount, method, date, created_at, cancelled, cancel_reason',
          )
          .eq('member_id', memberRow.id)
          .order('date', { ascending: false })
          .order('created_at', { ascending: false })
          .returns<SupabasePaymentRow[]>(),
      ])

      if (paymentsRes.error) {
        setPaymentRows([])
        setPaymentsError(`Unable to load payment records: ${paymentsRes.error.message}`)
      } else {
        setPaymentRows(paymentsRes.data ?? [])
        setPaymentsError(null)
      }

      if (membershipRes.error) {
        setMembershipRecord(null)
        setAccessStatus('error')
        setAccessError(`Unable to verify membership status: ${membershipRes.error.message}`)
        return
      }

      if (!membershipRes.data) {
        setMembershipRecord(null)
        setAccessStatus('no_membership')
        setAccessError(
          'No active membership plan was found for your account. Please select a plan or contact the front desk.',
        )
        return
      }

      setMembershipRecord(membershipRes.data)

      if (isDateExpired(membershipRes.data.end_date)) {
        setAccessStatus('expired')
        setAccessError(
          `Your membership expired on ${formatReadableDate(membershipRes.data.end_date)}. Please renew your membership to access the Member Dashboard.`,
        )
        return
      }

      setAccessStatus('active')
      setAccessError(null)
    } catch (err) {
      setMemberRecord(null)
      setMembershipRecord(null)
      setPaymentRows([])
      setAccessStatus('error')
      setAccessError(
        err instanceof Error
          ? mapAuthErrorMessage(err.message)
          : 'Network error while verifying membership.',
      )
    } finally {
      setMembershipLoading(false)
      setPaymentsLoading(false)
    }
  }, [])

  // Restore existing Supabase session & subscribe to auth state changes
  useEffect(() => {
    let mounted = true

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return
        if (error) {
          setAccessStatus('error')
          setAccessError(mapAuthErrorMessage(error.message))
        }
        const restored = data.session ?? null
        setSession(restored)
        if (restored?.user?.id) {
          void loadMemberAndMembership(restored.user.id)
        } else {
          clearMemberState()
        }
      })
      .catch((err: unknown) => {
        if (!mounted) return
        setAccessStatus('error')
        setAccessError(
          err instanceof Error ? mapAuthErrorMessage(err.message) : 'Failed to restore session.',
        )
      })
      .finally(() => {
        if (mounted) setAuthLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)

      if (nextSession?.user?.id) {
        queueMicrotask(() => {
          if (mounted) {
            void loadMemberAndMembership(nextSession.user.id)
          }
        })
      } else {
        clearMemberState()
      }

      setAuthLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [clearMemberState, loadMemberAndMembership])

  const signInWithPassword = async (
    email: string,
    password: string,
  ): Promise<AuthActionResult> => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        return { ok: false, error: mapAuthErrorMessage(error.message) }
      }

      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? mapAuthErrorMessage(err.message)
            : 'Network error while signing in.',
      }
    }
  }

  const invokeMemberAuthStep = async (
    body: Record<string, unknown>,
    fallbackSuccessMessage: string,
  ): Promise<AuthActionResult> => {
    try {
      const { data, error } = await supabase.functions.invoke<{
        success?: boolean
        message?: string
        error?: string
      }>('activate-member-account', { body })

      if (error) {
        const detailedError = await extractEdgeFunctionError(error)
        return { ok: false, error: detailedError }
      }

      if (data?.error) {
        return { ok: false, error: data.error }
      }

      if (!data?.success) {
        const looksLikeStub =
          typeof data?.message === 'string' && data.message.includes('Hello Functions')
        return {
          ok: false,
          error: looksLikeStub
            ? 'The live activate-member-account Edge Function on Supabase is still using the default Hello World code and has not been deployed yet.'
            : 'The server-side member auth function has not been deployed yet.',
        }
      }

      return {
        ok: true,
        message: data.message ?? fallbackSuccessMessage,
      }
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? mapAuthErrorMessage(err.message)
            : 'Network error while contacting member services.',
      }
    }
  }

  const checkActivationEligibility = async (email: string): Promise<AuthActionResult> => {
    return invokeMemberAuthStep(
      { step: 'check-eligibility', email: email.trim() },
      'Membership verified. Create a password below to activate your account.',
    )
  }

  const completeAccountActivation = async ({
    email,
    password,
  }: CompleteActivationInput): Promise<AuthActionResult> => {
    const cleanEmail = email.trim()
    const activationRes = await invokeMemberAuthStep(
      { step: 'complete-activation-direct', email: cleanEmail, password },
      'Your member account is now activated.',
    )

    if (!activationRes.ok) {
      return activationRes
    }

    const signInRes = await signInWithPassword(cleanEmail, password)
    if (!signInRes.ok) {
      return {
        ok: false,
        error:
          signInRes.error ??
          'Your account was activated, but automatic sign-in failed. Please log in manually.',
      }
    }

    return activationRes
  }

  const checkPasswordResetEligibility = async (email: string): Promise<AuthActionResult> => {
    return invokeMemberAuthStep(
      { step: 'check-reset-eligibility', email: email.trim() },
      'Account verified. Enter your new password below.',
    )
  }

  const resetMemberPassword = async ({
    email,
    password,
  }: ResetPasswordInput): Promise<AuthActionResult> => {
    return invokeMemberAuthStep(
      { step: 'reset-password-direct', email: email.trim(), password },
      'Your password has been updated successfully.',
    )
  }

  const updateMemberProfile = async (updates: {
    name: string
    phone: string
  }): Promise<AuthActionResult> => {
    if (!session?.user?.id || !memberRecord?.id) {
      return { ok: false, error: 'You must be signed in to update your profile.' }
    }

    const trimmedName = updates.name.trim()
    const trimmedPhone = updates.phone.trim()
    if (trimmedName.length < 2) {
      return { ok: false, error: 'Full name must be at least 2 characters.' }
    }
    if (trimmedPhone.length < 7) {
      return { ok: false, error: 'Please enter a valid phone number.' }
    }

    try {
      const { data, error } = await supabase.rpc('rpc_update_my_profile', {
        p_name: trimmedName,
        p_phone: trimmedPhone,
      })

      if (error) {
        return { ok: false, error: error.message }
      }

      if (!data) {
        return {
          ok: false,
          error: 'Profile update did not return your updated member record.',
        }
      }

      setMemberRecord(data as SupabaseMemberRow)
      return { ok: true, message: 'Your profile has been updated successfully.' }
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? mapAuthErrorMessage(err.message)
            : 'Network error while updating profile.',
      }
    }
  }

  const refreshPayments = async () => {
    if (!memberRecord?.id) return
    setPaymentsLoading(true)
    setPaymentsError(null)

    try {
      const { data, error } = await supabase
        .from('payments')
        .select(
          'id, member_id, membership_id, plan_name, amount, method, date, created_at, cancelled, cancel_reason',
        )
        .eq('member_id', memberRecord.id)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
        .returns<SupabasePaymentRow[]>()

      if (error) {
        setPaymentRows([])
        setPaymentsError(`Unable to load payment records: ${error.message}`)
        return
      }

      setPaymentRows(data ?? [])
    } catch (err) {
      setPaymentRows([])
      setPaymentsError(
        err instanceof Error
          ? mapAuthErrorMessage(err.message)
          : 'Network error while loading payment records.',
      )
    } finally {
      setPaymentsLoading(false)
    }
  }

  const refreshMemberData = async () => {
    if (session?.user?.id) {
      await loadMemberAndMembership(session.user.id)
    }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setSession(null)
    clearMemberState()
  }

  const planRecord = normalizePlan(membershipRecord?.plan)

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        memberRecord,
        membershipRecord,
        planRecord,
        paymentRows,
        paymentsLoading,
        paymentsError,
        authLoading,
        membershipLoading,
        accessStatus,
        accessError,
        isAuthenticated: Boolean(session?.user),
        isAuthorizedMember: Boolean(session?.user) && accessStatus === 'active',
        signInWithPassword,
        checkActivationEligibility,
        completeAccountActivation,
        checkPasswordResetEligibility,
        resetMemberPassword,
        updateMemberProfile,
        refreshPayments,
        refreshMemberData,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
