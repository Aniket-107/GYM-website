import { useState } from 'react'
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Circle,
  Clock,
  Dumbbell,
  Flame,
  Megaphone,
  ShieldCheck,
  Trophy,
} from 'lucide-react'
import type {
  GymAnnouncement,
  MemberNavSection,
  MemberProfile,
  MembershipInfo,
  WeeklyActivityPoint,
  WorkoutPlan,
} from '../../data/memberData'
import { cn } from '../../lib/cn'

interface DashboardOverviewProps {
  member: MemberProfile
  membership: MembershipInfo
  totalWorkoutsCompleted: number
  monthlyAttendanceDays: number
  monthlyAttendanceGoal: number
  streakDays: number
  weeklyActivity: WeeklyActivityPoint[]
  todayWorkout: WorkoutPlan | undefined
  announcements: GymAnnouncement[]
  onToggleExercise: (planId: string, exerciseId: string) => void
  onNavigate: (section: MemberNavSection) => void
}

export function DashboardOverview({
  member,
  membership,
  totalWorkoutsCompleted,
  monthlyAttendanceDays,
  monthlyAttendanceGoal,
  streakDays,
  weeklyActivity,
  todayWorkout,
  announcements,
  onToggleExercise,
  onNavigate,
}: DashboardOverviewProps) {
  const [selectedDay, setSelectedDay] = useState<string>('Sat')
  const maxMinutes = Math.max(...weeklyActivity.map((d) => d.minutes), 1)
  const attendancePercent = Math.round((monthlyAttendanceDays / monthlyAttendanceGoal) * 100)
  const activePoint = weeklyActivity.find((d) => d.day === selectedDay) ?? weeklyActivity[0]
  const weeklyTotalMinutes = weeklyActivity.reduce((sum, item) => sum + item.minutes, 0)
  const weeklyTotalCalories = weeklyActivity.reduce((sum, item) => sum + item.calories, 0)

  const todayDoneCount = todayWorkout
    ? todayWorkout.exercises.filter((ex) => ex.completed).length
    : 0
  const todayTotalCount = todayWorkout ? todayWorkout.exercises.length : 0

  return (
    <div className="space-y-6">
      {/* Welcome & Membership Status Banner */}
      <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-[#111111] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                <ShieldCheck size={13} className="text-[#ffb703]" />
                {membership.planName} Member
              </span>
              <span className="border border-[#111111] bg-[#ffb703] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                Status: {membership.status}
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#111111]">
              Ready to Train, {member.name}?
            </h2>
            <p className="mt-1 text-sm text-[#666666]">
              Goal: <span className="font-semibold text-[#111111]">{member.fitnessGoal}</span> · Coach:{' '}
              <span className="font-semibold text-[#111111]">{member.assignedCoach}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 border-t border-[#cccccc] pt-4 lg:border-t-0 lg:pt-0">
            <div className="border-2 border-[#111111] bg-[#f4f4f4] px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                Membership Expiry
              </p>
              <p className="mt-0.5 font-display text-xl font-bold uppercase text-[#111111]">
                {membership.expiryDate}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('membership')}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 border-2 border-[#111111] bg-[#e60000] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-[3px_3px_0px_0px_#111111] transition-all hover:bg-[#b30000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer"
            >
              View Membership
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* Top 4 KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Member Metrics">
        {/* Card 1: Active Membership */}
        <article className="border-2 border-[#111111] bg-white p-5 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex items-start justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[#666666]">
              Membership Status
            </p>
            <span className="grid h-9 w-9 place-items-center border border-[#111111] bg-[#111111] text-[#ffb703]">
              <ShieldCheck size={18} />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold uppercase text-[#111111]">
            {membership.status}
          </p>
          <p className="mt-1 text-xs font-medium text-[#666666]">
            {membership.planName} ({membership.billingCycle}) · Expires {membership.expiryDate}
          </p>
        </article>

        {/* Card 2: Total Workouts Completed */}
        <article className="border-2 border-[#111111] bg-white p-5 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex items-start justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[#666666]">
              Workouts Completed
            </p>
            <span className="grid h-9 w-9 place-items-center border border-[#111111] bg-[#e60000] text-white">
              <Dumbbell size={18} />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold uppercase text-[#111111]">
            {totalWorkoutsCompleted}
          </p>
          <p className="mt-1 text-xs font-medium text-[#666666]">
            +4 sessions logged this week
          </p>
        </article>

        {/* Card 3: Monthly Gym Attendance */}
        <article className="border-2 border-[#111111] bg-white p-5 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex items-start justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[#666666]">
              Monthly Attendance
            </p>
            <span className="grid h-9 w-9 place-items-center border border-[#111111] bg-[#111111] text-white">
              <CalendarCheck size={18} />
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <p className="font-display text-3xl font-bold uppercase text-[#111111]">
              {monthlyAttendanceDays} / {monthlyAttendanceGoal}
            </p>
            <span className="text-xs font-bold text-[#e60000]">{attendancePercent}%</span>
          </div>
          <div className="mt-2 h-2 w-full border border-[#111111] bg-[#f4f4f4]">
            <div
              className="h-full bg-[#e60000] transition-all duration-500"
              style={{ width: `${Math.min(attendancePercent, 100)}%` }}
            />
          </div>
        </article>

        {/* Card 4: Current Workout Streak */}
        <article className="border-2 border-[#111111] bg-white p-5 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex items-start justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[#666666]">
              Workout Streak
            </p>
            <span className="grid h-9 w-9 place-items-center border border-[#111111] bg-[#ffb703] text-[#111111]">
              <Flame size={18} />
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <p className="font-display text-3xl font-bold uppercase text-[#111111]">
              {streakDays} Days
            </p>
            <span className="inline-flex items-center gap-1 bg-[#ffb703]/30 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#111111]">
              <Trophy size={10} /> Personal Best: 14
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-[#666666]">
            Complete today&apos;s session to hit Day {streakDays + 1}
          </p>
        </article>
      </section>

      {/* Main Grid: Weekly Activity Chart + Today's Workout Schedule */}
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        {/* Weekly Workout Activity Chart */}
        <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#cccccc] pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
                Activity Overview
              </p>
              <h3 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-wide text-[#111111]">
                Weekly Workout Activity
              </h3>
            </div>

            <div className="flex items-center gap-4 sm:text-right">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Total Time
                </p>
                <p className="font-display text-xl font-bold text-[#111111]">
                  {weeklyTotalMinutes} min
                </p>
              </div>
              <div className="border-l border-[#cccccc] pl-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Est. Burn
                </p>
                <p className="font-display text-xl font-bold text-[#e60000]">
                  {weeklyTotalCalories.toLocaleString()} kcal
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Bar Chart */}
          <div className="mt-6">
            <div className="grid h-44 sm:h-52 grid-cols-7 items-end gap-1.5 sm:gap-4 border-b-2 border-[#111111] pb-2">
              {weeklyActivity.map((point) => {
                const heightPct = point.minutes > 0 ? Math.max((point.minutes / maxMinutes) * 100, 14) : 6
                const isSelected = point.day === selectedDay
                return (
                  <button
                    key={point.day}
                    type="button"
                    onClick={() => setSelectedDay(point.day)}
                    className="group flex h-full flex-col items-center justify-end gap-2 cursor-pointer focus:outline-none"
                    aria-label={`${point.day}: ${point.minutes} minutes`}
                  >
                    <span
                      className={cn(
                        'text-[10px] sm:text-[11px] font-bold transition-colors',
                        isSelected ? 'text-[#e60000]' : 'text-[#666666] group-hover:text-[#111111]',
                      )}
                    >
                      {point.minutes > 0 ? `${point.minutes}m` : 'Rest'}
                    </span>
                    <div className="flex w-full max-w-[44px] flex-1 items-end">
                      <div
                        className={cn(
                          'w-full border-2 border-[#111111] transition-all duration-300',
                          point.minutes === 0
                            ? 'bg-[#e8e8e8] border-dashed'
                            : isSelected
                              ? 'bg-[#e60000] shadow-[3px_3px_0px_0px_#111111] -translate-y-0.5'
                              : 'bg-[#111111] group-hover:bg-[#ffb703]',
                        )}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Day labels */}
            <div className="mt-2 grid grid-cols-7 gap-1.5 sm:gap-4 text-center">
              {weeklyActivity.map((point) => (
                <span
                  key={point.day}
                  className={cn(
                    'text-[10px] sm:text-xs font-bold uppercase tracking-wider',
                    point.day === selectedDay ? 'text-[#e60000]' : 'text-[#666666]',
                  )}
                >
                  {point.day}
                </span>
              ))}
            </div>

            {/* Selected Day Details Strip */}
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 border-2 border-[#111111] bg-[#f4f4f4] px-3.5 py-3 sm:px-4">
              <div className="flex items-center gap-2">
                <span className="bg-[#ffb703] px-2 py-0.5 text-xs font-bold uppercase text-[#111111]">
                  {activePoint.day}
                </span>
                <span className="text-sm font-semibold text-[#111111]">
                  {activePoint.sessions > 0
                    ? `${activePoint.minutes} mins · ${activePoint.calories} kcal burned`
                    : 'Scheduled Recovery Day'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="text-xs font-bold uppercase tracking-wider text-[#e60000] hover:underline cursor-pointer"
              >
                View Full Analytics →
              </button>
            </div>
          </div>
        </section>

        {/* Today's Workout Schedule */}
        <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111] flex flex-col">
          <div className="flex items-start justify-between gap-3 border-b border-[#cccccc] pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
                Today&apos;s Training
              </p>
              <h3 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-wide text-[#111111]">
                {todayWorkout ? todayWorkout.title : 'Rest & Recovery'}
              </h3>
            </div>
            {todayWorkout && (
              <span className="border border-[#111111] bg-[#ffb703] px-2.5 py-1 text-xs font-bold text-[#111111]">
                {todayDoneCount}/{todayTotalCount} Done
              </span>
            )}
          </div>

          {todayWorkout ? (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-[#666666]">
                <span>Focus: {todayWorkout.focus}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} /> {todayWorkout.durationMinutes} min
                </span>
              </div>

              <ul className="mt-4 space-y-2.5 flex-1">
                {todayWorkout.exercises.map((exercise) => (
                  <li key={exercise.id}>
                    <button
                      type="button"
                      onClick={() => onToggleExercise(todayWorkout.id, exercise.id)}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 border border-[#111111] p-3 text-left transition-colors cursor-pointer',
                        exercise.completed
                          ? 'bg-[#f4f4f4] text-[#666666]'
                          : 'bg-white hover:bg-[#ffb703]/15',
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {exercise.completed ? (
                          <CheckCircle2 size={18} className="shrink-0 text-[#e60000]" />
                        ) : (
                          <Circle size={18} className="shrink-0 text-[#111111]" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={cn(
                              'line-clamp-2 sm:truncate text-sm font-bold',
                              exercise.completed ? 'line-through text-[#666666]' : 'text-[#111111]',
                            )}
                          >
                            {exercise.name}
                          </p>
                          <p className="text-xs text-[#666666]">
                            {exercise.sets} sets × {exercise.reps} reps · {exercise.targetLoad}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#111111] border border-[#111111]/30 px-2 py-0.5">
                        {exercise.completed ? 'Done' : 'Pending'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-4 text-sm text-[#666666]">No workout scheduled for today.</p>
          )}
        </section>
      </div>

      {/* Recent Announcements */}
      <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
        <div className="flex items-center justify-between gap-3 border-b border-[#cccccc] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
              Club Updates
            </p>
            <h3 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-wide text-[#111111]">
              Recent Announcements
            </h3>
          </div>
          <span className="grid h-9 w-9 shrink-0 place-items-center border border-[#111111] bg-[#111111] text-[#ffb703]">
            <Megaphone size={17} />
          </span>
        </div>

        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {announcements.map((item) => (
            <li
              key={item.id}
              className="border border-[#111111] bg-white p-3.5 transition-colors hover:bg-[#f4f4f4]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="bg-[#111111] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    {item.category}
                  </span>
                  {item.isNew && (
                    <span className="bg-[#ffb703] px-2 py-0.5 text-[10px] font-bold uppercase text-[#111111]">
                      New
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-[#666666]">{item.date}</span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#111111]">{item.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#666666]">{item.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
