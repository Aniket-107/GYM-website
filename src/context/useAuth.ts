import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import type {
  MembershipAccessStatus,
  SupabaseMemberRow,
  SupabaseMembershipRow,
  SupabasePaymentRow,
  SupabasePlanRow,
} from '../types/supabaseMember'

export interface AuthActionResult {
  ok: boolean
  error?: string
  message?: string
}

export interface CompleteActivationInput {
  email: string
  password: string
}

export interface ResetPasswordInput {
  email: string
  password: string
}

export interface AuthContextValue {
  session: Session | null
  user: User | null
  memberRecord: SupabaseMemberRow | null
  membershipRecord: SupabaseMembershipRow | null
  planRecord: SupabasePlanRow | null
  paymentRows: SupabasePaymentRow[]
  paymentsLoading: boolean
  paymentsError: string | null
  authLoading: boolean
  membershipLoading: boolean
  accessStatus: MembershipAccessStatus
  accessError: string | null
  isAuthenticated: boolean
  isAuthorizedMember: boolean
  signInWithPassword: (email: string, password: string) => Promise<AuthActionResult>
  checkActivationEligibility: (email: string) => Promise<AuthActionResult>
  completeAccountActivation: (input: CompleteActivationInput) => Promise<AuthActionResult>
  checkPasswordResetEligibility: (email: string) => Promise<AuthActionResult>
  resetMemberPassword: (input: ResetPasswordInput) => Promise<AuthActionResult>
  updateMemberProfile: (updates: { name: string; phone: string }) => Promise<AuthActionResult>
  refreshPayments: () => Promise<void>
  refreshMemberData: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
