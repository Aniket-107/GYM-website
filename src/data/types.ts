export type StaffRole = 'owner' | 'staff'

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Bank transfer'

export type MemberLifecycleStatus = 'active' | 'expiring' | 'expired' | 'paused' | 'removed' | 'none'

export interface Plan {
  id: string
  name: string
  price: number
  durationDays: number
  periodLabel: string
  features: string[]
  active: boolean
  featured?: boolean
}

export interface Member {
  id: string
  name: string
  phone: string
  email: string
  joinedAt: string
  emergencyContactName?: string
  emergencyContactPhone?: string
  isPaused: boolean
  isRemoved: boolean
  removedAt?: string
  removedBy?: string
}

export interface Membership {
  id: string
  memberId: string
  planId: string | null
  planName: string
  pricePaid: number
  startDate: string
  endDate: string
  createdAt: string
  createdBy: string
}

export interface Adjustment {
  id: string
  memberId: string
  membershipId: string
  days: number
  previousEndDate: string
  newEndDate: string
  reason: string
  createdAt: string
  createdBy: string
}

export interface Payment {
  id: string
  memberId: string | null
  memberName: string
  memberPhone: string
  membershipId?: string
  planName?: string
  amount: number
  method: PaymentMethod
  date: string
  createdAt: string
  receivedBy: string
  note?: string
  cancelled?: boolean
  cancelReason?: string
  cancelledBy?: string
  cancelledAt?: string
  memberRemoved?: boolean
}

export interface MemberNote {
  id: string
  memberId: string
  text: string
  createdAt: string
  author: string
}

export interface StaffUser {
  id: string
  name: string
  email: string
  phone: string
  role: StaffRole
  active: boolean
  lastActive: string
}

export interface GymSettings {
  gymName: string
  phone: string
  address: string
  reminderDays: readonly number[]
}

export interface MemberSummary extends Member {
  currentMembership: Membership | null
  planId: string | null
  planName: string
  startDate: string | null
  endDate: string | null
  daysLeft: number | null
  status: MemberLifecycleStatus
}

export interface MemberDetail {
  member: MemberSummary
  memberships: Membership[]
  adjustments: Adjustment[]
  payments: Payment[]
  notes: MemberNote[]
}

export interface TodaySummary {
  activeMembersCount: number
  expiringThisWeekCount: number
  joinedThisMonthCount: number
  collectedTodayAmount: number
  expiringSoon: MemberSummary[]
  justExpired: MemberSummary[]
  latestPayments: Payment[]
}

export interface MonthlyRevenuePoint {
  ym: string
  label: string
  total: number
  isCurrent: boolean
}

export interface ListMembersParams {
  search?: string
  filter?: 'all' | 'expiring' | 'expired' | 'removed'
  planId?: string
  sortBy?: 'name' | 'endDate'
  sortDir?: 'asc' | 'desc'
  page?: number
  pageSize?: number
  includeRemoved?: boolean
}

export interface ListMembersResult {
  items: MemberSummary[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  counts: {
    all: number
    expiring: number
    expired: number
    removed: number
  }
}

export interface ListPaymentsParams {
  startDate?: string
  endDate?: string
  method?: PaymentMethod | 'all'
}

export interface ListPaymentsResult {
  items: Payment[]
  totalAmount: number
  monthlyChart: MonthlyRevenuePoint[]
}

export interface AddMemberInput {
  name: string
  phone: string
  email: string
  emergencyContactName?: string
  emergencyContactPhone?: string
  note?: string
}

export interface AddMemberResult {
  member: MemberSummary
}

export interface RenewMembershipInput {
  memberId: string
  planId: string
  startDate: string
  amount: number
  method: PaymentMethod
  note?: string
  staffName?: string
}

export interface RenewMembershipResult {
  member: MemberSummary
  membership: Membership
  payment: Payment | null
}

export interface AddDaysInput {
  memberId: string
  days: number
  reason: string
  staffName?: string
}

export interface RecordPaymentInput {
  memberId: string
  amount: number
  method: PaymentMethod
  membershipId?: string | null
  note?: string
}

export interface SavePlanInput {
  id?: string
  name: string
  price: number
  durationDays: number
  periodLabel: string
  features: string[]
  active: boolean
}

export interface AddStaffInput {
  name: string
  phone: string
  email: string
  password?: string
}

export interface SetStaffPasswordInput {
  staffId: string
  password?: string
}
