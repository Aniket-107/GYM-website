import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import {
  attendanceHistory,
  dashboardKpiDefaults,
  gymAnnouncements,
  initialMemberProfile,
  initialMembershipInfo,
  initialWorkoutPlans,
  weeklyActivityData,
  type MemberNavSection,
  type MemberProfile,
  type MembershipInfo,
  type PaymentRecord,
  type WorkoutPlan,
} from '../data/memberData'
import { useAuth } from '../context/useAuth'
import { MemberSidebar } from '../components/member/MemberSidebar'
import { MemberHeader } from '../components/member/MemberHeader'
import { DashboardOverview } from '../components/member/DashboardOverview'
import { MyProgressSection } from '../components/member/MyProgressSection'
import { MembershipSection } from '../components/member/MembershipSection'
import { PaymentHistorySection } from '../components/member/PaymentHistorySection'
import { ProfileSection } from '../components/member/ProfileSection'

function getDaysUntilEndIST(endDateStr: string | null | undefined): number | null {
  if (!endDateStr) return null
  const endPrefix = endDateStr.slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endPrefix)) return null

  const todayPrefix = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  const [ey, em, ed] = endPrefix.split('-').map(Number)
  const [ty, tm, td] = todayPrefix.split('-').map(Number)
  const endMs = Date.UTC(ey, em - 1, ed)
  const todayMs = Date.UTC(ty, tm - 1, td)
  return Math.round((endMs - todayMs) / (1000 * 60 * 60 * 24))
}

function formatDisplayDate(dateStr: string | null | undefined, fallback: string): string {
  if (!dateStr) return fallback
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
  return initials || 'DP'
}

export default function MemberPage() {
  const navigate = useNavigate()
  const {
    memberRecord,
    membershipRecord,
    planRecord,
    paymentRows,
    paymentsLoading,
    paymentsError,
    updateMemberProfile,
    refreshPayments,
    logout,
  } = useAuth()

  const [activeSection, setActiveSection] = useState<MemberNavSection>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [autoRenew, setAutoRenew] = useState(true)
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>(initialWorkoutPlans)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const displayName = memberRecord?.name || 'Member'
  const member: MemberProfile = {
    ...initialMemberProfile,
    id: memberRecord ? `DPG-${memberRecord.id.slice(0, 8).toUpperCase()}` : initialMemberProfile.id,
    name: displayName,
    email: memberRecord?.email || initialMemberProfile.email,
    phone: memberRecord?.phone || 'Not provided',
    avatarInitials: getInitials(displayName),
    joinDate: formatDisplayDate(
      memberRecord?.joined_at ?? memberRecord?.created_at,
      initialMemberProfile.joinDate,
    ),
  }

  const realPaymentRecords: PaymentRecord[] = paymentRows.map((row) => {
    const numericAmount = Number(row.amount)
    const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0
    const resolvedPlanName =
      row.plan_name ??
      (row.membership_id && row.membership_id === membershipRecord?.id
        ? (planRecord?.name ?? membershipRecord?.plan_name)
        : null)

    const baseDescription = resolvedPlanName
      ? `${resolvedPlanName} Membership Payment`
      : 'Diamond Pro Gym Membership Payment'

    return {
      id: row.id,
      invoiceNumber: `PAY-${row.id.slice(0, 8).toUpperCase()}`,
      date: formatDisplayDate(row.date || row.created_at, '—'),
      description:
        row.cancelled && row.cancel_reason
          ? `${baseDescription} (${row.cancel_reason})`
          : baseDescription,
      method: row.method || 'Recorded Payment',
      amount: `₹${safeAmount.toLocaleString('en-IN')}`,
      status: row.cancelled ? 'Cancelled' : 'Paid',
    }
  })

  const resolvedPlanName =
    planRecord?.name ?? membershipRecord?.plan_name ?? initialMembershipInfo.planName

  const formattedPrice =
    planRecord && typeof planRecord.price === 'number'
      ? `₹${planRecord.price.toLocaleString('en-IN')} ${planRecord.period_label}`.trim()
      : membershipRecord && typeof membershipRecord.price_paid === 'number'
        ? `₹${membershipRecord.price_paid.toLocaleString('en-IN')}`
        : initialMembershipInfo.priceLabel

  const daysUntilEnd = getDaysUntilEndIST(membershipRecord?.end_date)
  const resolvedMembershipStatus: MembershipInfo['status'] = memberRecord?.is_paused
    ? 'Paused'
    : daysUntilEnd !== null && daysUntilEnd < 0
      ? 'Expired'
      : daysUntilEnd !== null && daysUntilEnd <= 7
        ? 'Expiring Soon'
        : 'Active'

  const membership: MembershipInfo = {
    planName: resolvedPlanName,
    billingCycle: planRecord?.period_label
      ? planRecord.period_label.replace(/^\s*\/\s*/, '').toUpperCase()
      : initialMembershipInfo.billingCycle,
    status: resolvedMembershipStatus,
    priceLabel: formattedPrice,
    startDate: formatDisplayDate(membershipRecord?.start_date, initialMembershipInfo.startDate),
    expiryDate: formatDisplayDate(membershipRecord?.end_date, initialMembershipInfo.expiryDate),
    nextBillingDate: formatDisplayDate(
      membershipRecord?.end_date,
      initialMembershipInfo.nextBillingDate,
    ),
    autoRenew,
    memberCode: membershipRecord
      ? `DPG-${membershipRecord.id.slice(0, 8).toUpperCase()}`
      : initialMembershipInfo.memberCode,
    benefits:
      planRecord?.features && planRecord.features.length > 0
        ? planRecord.features
        : initialMembershipInfo.benefits,
  }

  const handleSaveProfile = async (updates: { name: string; phone: string }) => {
    return updateMemberProfile(updates)
  }

  const handleToggleExercise = (planId: string, exerciseId: string) => {
    setWorkoutPlans((prev) =>
      prev.map((plan) =>
        plan.id !== planId
          ? plan
          : {
              ...plan,
              exercises: plan.exercises.map((exercise) =>
                exercise.id === exerciseId
                  ? { ...exercise, completed: !exercise.completed }
                  : exercise,
              ),
            },
      ),
    )
  }

  const handleToggleAutoRenew = () => {
    setAutoRenew((prev) => !prev)
  }

  const todayWorkout = workoutPlans.find((plan) => plan.isToday) ?? workoutPlans[0]

  const todayAllDone = todayWorkout
    ? todayWorkout.exercises.length > 0 && todayWorkout.exercises.every((ex) => ex.completed)
    : false
  const totalWorkoutsCompleted =
    dashboardKpiDefaults.totalWorkoutsCompleted + (todayAllDone ? 1 : 0)

  return (
    <div className="flex min-h-screen bg-[#f4f4f4] text-[#050505]">
      <MemberSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onLogoutClick={() => setShowLogoutConfirm(true)}
        member={member}
        membership={membership}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <MemberHeader
          member={member}
          membership={membership}
          activeSection={activeSection}
          streakDays={dashboardKpiDefaults.currentStreakDays}
          announcements={gymAnnouncements}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveSection}
        />

        <div className="flex-1 p-3.5 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8">
          {activeSection === 'dashboard' && (
            <DashboardOverview
              member={member}
              membership={membership}
              totalWorkoutsCompleted={totalWorkoutsCompleted}
              monthlyAttendanceDays={dashboardKpiDefaults.monthlyAttendanceDays}
              monthlyAttendanceGoal={dashboardKpiDefaults.monthlyAttendanceGoal}
              streakDays={dashboardKpiDefaults.currentStreakDays}
              weeklyActivity={weeklyActivityData}
              todayWorkout={todayWorkout}
              announcements={gymAnnouncements}
              onToggleExercise={handleToggleExercise}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'progress' && (
            <MyProgressSection
              member={member}
              attendanceHistory={attendanceHistory}
              streakDays={dashboardKpiDefaults.currentStreakDays}
            />
          )}

          {activeSection === 'membership' && (
            <MembershipSection
              member={member}
              membership={membership}
              onToggleAutoRenew={handleToggleAutoRenew}
            />
          )}

          {activeSection === 'payments' && (
            <PaymentHistorySection
              records={realPaymentRecords}
              member={member}
              loading={paymentsLoading}
              error={paymentsError}
              onRetry={() => void refreshPayments()}
            />
          )}

          {activeSection === 'profile' && (
            <ProfileSection
              member={member}
              membership={membership}
              onSaveProfile={handleSaveProfile}
            />
          )}
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
        >
          <div className="w-full max-w-sm border-2 border-[#111111] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#e60000] sm:shadow-[6px_6px_0px_0px_#e60000]">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center border border-[#111111] bg-[#ffb703] text-[#111111]">
                <ShieldAlert size={20} />
              </span>
              <h2
                id="logout-modal-title"
                className="font-display text-2xl font-bold uppercase text-[#111111]"
              >
                Confirm Logout
              </h2>
            </div>
            <p className="mt-3 text-sm text-[#666666]">
              Are you sure you want to sign out of your Diamond Pro Gym member dashboard?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={loggingOut}
                onClick={async () => {
                  setLoggingOut(true)
                  try {
                    await logout()
                    setShowLogoutConfirm(false)
                    navigate('/', { replace: true })
                  } finally {
                    setLoggingOut(false)
                  }
                }}
                className="min-h-[44px] flex-1 border-2 border-[#111111] bg-[#e60000] py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#b30000] disabled:opacity-60 cursor-pointer"
              >
                {loggingOut ? 'Signing Out...' : 'Yes, Logout'}
              </button>
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setShowLogoutConfirm(false)}
                className="min-h-[44px] flex-1 border-2 border-[#111111] bg-white py-2.5 text-xs font-bold uppercase tracking-widest text-[#111111] hover:bg-[#f4f4f4] cursor-pointer"
              >
                Stay Signed In
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
