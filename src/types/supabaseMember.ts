export interface SupabasePlanRow {
  id: string
  name: string
  price: number
  duration_days: number
  period_label: string
  features: string[] | null
  active: boolean
  featured: boolean
  created_at: string
  updated_at: string
}

export interface SupabaseMemberRow {
  id: string
  auth_user_id: string | null
  name: string
  email: string
  phone: string | null
  is_paused: boolean
  is_removed: boolean
  joined_at: string | null
  created_at: string
}

export interface SupabaseMembershipRow {
  id: string
  member_id: string
  plan_id: string | null
  plan_name: string
  price_paid: number
  start_date: string
  end_date: string
  created_at: string
  plan?: SupabasePlanRow | SupabasePlanRow[] | null
}

export interface SupabasePaymentRow {
  id: string
  member_id: string
  membership_id: string | null
  plan_name: string | null
  amount: number
  method: string | null
  date: string
  created_at: string
  cancelled: boolean
  cancel_reason: string | null
}

export type MembershipAccessStatus =
  | 'unauthenticated'
  | 'loading'
  | 'active'
  | 'expired'
  | 'paused'
  | 'removed'
  | 'no_member_record'
  | 'no_membership'
  | 'error'
