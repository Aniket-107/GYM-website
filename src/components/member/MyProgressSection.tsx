import { CalendarCheck, Flame } from 'lucide-react'
import type { AttendanceMonthStat, MemberProfile } from '../../data/memberData'
import { cn } from '../../lib/cn'

interface MyProgressSectionProps {
  member: MemberProfile
  attendanceHistory: AttendanceMonthStat[]
  streakDays: number
}

export function MyProgressSection({
  member,
  attendanceHistory,
  streakDays,
}: MyProgressSectionProps) {
  const maxVisits = Math.max(...attendanceHistory.map((m) => Math.max(m.visits, m.target)), 1)
  const avgVisits = Math.round(
    attendanceHistory.reduce((sum, item) => sum + item.visits, 0) / attendanceHistory.length,
  )

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Progress KPI Strip: Current Weight, Avg Monthly Visits, Active Streak */}
      <section className="grid gap-4 sm:grid-cols-3">
        <article className="border-2 border-[#111111] bg-white p-4 sm:p-5 shadow-[4px_4px_0px_0px_#111111]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#666666]">Current Weight</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#111111]">
            {member.weightKg} kg
          </p>
          <p className="mt-1 text-xs font-semibold text-[#e60000]">
            Target: {member.targetWeightKg} kg
          </p>
        </article>

        <article className="border-2 border-[#111111] bg-white p-4 sm:p-5 shadow-[4px_4px_0px_0px_#111111]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#666666]">
            Avg Monthly Visits
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-[#111111]">{avgVisits} Days</p>
          <p className="mt-1 text-xs text-[#666666]">6-month rolling average</p>
        </article>

        <article className="border-2 border-[#111111] bg-[#111111] p-4 sm:p-5 text-white shadow-[4px_4px_0px_0px_#e60000]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[#ffb703]">
              Active Streak
            </p>
            <Flame size={18} className="text-[#ffb703]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold">{streakDays} Days</p>
          <p className="mt-1 text-xs text-white/70">Top 8% consistency in club</p>
        </article>
      </section>

      {/* 6-Month Attendance Statistics */}
      <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
        <div className="flex items-center justify-between gap-3 border-b border-[#cccccc] pb-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
              Consistency Tracking
            </p>
            <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold uppercase text-[#111111]">
              6-Month Attendance Statistics
            </h2>
          </div>
          <span className="grid h-9 w-9 shrink-0 place-items-center border border-[#111111] bg-[#111111] text-white">
            <CalendarCheck size={18} />
          </span>
        </div>

        <div className="mt-6 grid h-48 sm:h-56 grid-cols-6 items-end gap-2 sm:gap-4 border-b-2 border-[#111111] pb-2">
          {attendanceHistory.map((item) => {
            const visitHeight = Math.round((item.visits / maxVisits) * 100)
            const hitGoal = item.visits >= item.target
            return (
              <div key={item.month} className="flex h-full flex-col items-center justify-end gap-1.5 sm:gap-2">
                <span className="text-[11px] sm:text-xs font-bold text-[#111111]">{item.visits}d</span>
                <div className="flex w-full max-w-[44px] flex-1 items-end">
                  <div
                    className={cn(
                      'w-full border-2 border-[#111111] transition-all',
                      hitGoal ? 'bg-[#e60000]' : 'bg-[#111111]',
                    )}
                    style={{ height: `${visitHeight}%` }}
                    title={`${item.month}: ${item.visits} visits (goal: ${item.target})`}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-2 grid grid-cols-6 gap-2 sm:gap-4 text-center">
          {attendanceHistory.map((item) => (
            <div key={item.month}>
              <p className="text-[11px] sm:text-xs font-bold uppercase text-[#111111]">{item.month}</p>
              <p className="text-[10px] text-[#666666]">Goal {item.target}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 border-2 border-[#111111] bg-[#f4f4f4] px-4 py-3 text-xs font-semibold text-[#111111]">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 border border-[#111111] bg-[#e60000]" /> Goal Achieved
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 border border-[#111111] bg-[#111111]" /> Below Target
          </span>
        </div>
      </section>
    </div>
  )
}
