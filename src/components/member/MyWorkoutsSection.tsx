import { useState } from 'react'
import { CheckCircle2, Circle, Clock, Dumbbell, Flame } from 'lucide-react'
import type { WorkoutPlan } from '../../data/memberData'
import { cn } from '../../lib/cn'

interface MyWorkoutsSectionProps {
  plans: WorkoutPlan[]
  onToggleExercise: (planId: string, exerciseId: string) => void
}

export function MyWorkoutsSection({ plans, onToggleExercise }: MyWorkoutsSectionProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[0]?.id ?? '')
  const activePlan = plans.find((plan) => plan.id === selectedPlanId) ?? plans[0]

  const totalExercises = plans.reduce((acc, p) => acc + p.exercises.length, 0)
  const completedExercises = plans.reduce(
    (acc, p) => acc + p.exercises.filter((ex) => ex.completed).length,
    0,
  )
  const overallPct = totalExercises > 0 ? Math.round((completedExercises / totalExercises) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Top Summary Bar */}
      <section className="border-2 border-[#111111] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
              Weekly Training Split
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide text-[#111111]">
              Assigned Workout Plans
            </h2>
            <p className="mt-1 text-sm text-[#666666]">
              Click any exercise row to mark sets and reps as completed for this cycle.
            </p>
          </div>

          <div className="flex items-center gap-4 border-2 border-[#111111] bg-[#f4f4f4] px-4 py-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                Cycle Completion
              </p>
              <p className="font-display text-2xl font-bold text-[#111111]">
                {completedExercises} / {totalExercises} Exercises ({overallPct}%)
              </p>
            </div>
            <span className="grid h-10 w-10 place-items-center border border-[#111111] bg-[#ffb703] text-[#111111]">
              <Dumbbell size={18} />
            </span>
          </div>
        </div>
      </section>

      {/* Plan Selector Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const done = plan.exercises.filter((ex) => ex.completed).length
          const total = plan.exercises.length
          const pct = total > 0 ? Math.round((done / total) * 100) : 0
          const isSelected = activePlan?.id === plan.id

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlanId(plan.id)}
              className={cn(
                'border-2 border-[#111111] p-4 text-left transition-all cursor-pointer',
                isSelected
                  ? 'bg-[#111111] text-white shadow-[4px_4px_0px_0px_#e60000]'
                  : 'bg-white text-[#111111] shadow-[4px_4px_0px_0px_#111111] hover:bg-[#f4f4f4]',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                    plan.isToday
                      ? 'bg-[#e60000] text-white'
                      : isSelected
                        ? 'bg-[#ffb703] text-[#111111]'
                        : 'bg-[#e8e8e8] text-[#111111]',
                  )}
                >
                  {plan.dayLabel}
                </span>
                <span
                  className={cn(
                    'text-xs font-bold',
                    isSelected ? 'text-[#ffb703]' : 'text-[#e60000]',
                  )}
                >
                  {pct}%
                </span>
              </div>
              <h3 className="mt-2.5 font-display text-xl font-bold uppercase tracking-wide">
                {plan.title}
              </h3>
              <p className={cn('mt-1 text-xs', isSelected ? 'text-white/70' : 'text-[#666666]')}>
                {plan.focus}
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px] font-semibold">
                <span>{plan.durationMinutes} min</span>
                <span>
                  {done}/{total} Completed
                </span>
              </div>
            </button>
          )
        })}
      </section>

      {/* Active Plan Exercise List */}
      {activePlan && (
        <section className="border-2 border-[#111111] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#111111] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#ffb703] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#111111]">
                  {activePlan.dayLabel}
                </span>
                <span className="inline-flex items-center gap-1 border border-[#111111] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#111111]">
                  <Flame size={12} className="text-[#e60000]" />
                  {activePlan.intensity} Intensity
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#666666]">
                  <Clock size={13} />
                  {activePlan.durationMinutes} mins
                </span>
              </div>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111]">
                {activePlan.title}
              </h3>
              <p className="text-sm text-[#666666]">Primary Focus: {activePlan.focus}</p>
            </div>

            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                Session Progress
              </p>
              <p className="font-display text-2xl font-bold text-[#e60000]">
                {activePlan.exercises.filter((e) => e.completed).length} / {activePlan.exercises.length}
              </p>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[#111111] bg-[#f4f4f4] text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  <th className="px-4 py-3">Exercise</th>
                  <th className="px-4 py-3">Muscle</th>
                  <th className="px-4 py-3">Sets</th>
                  <th className="px-4 py-3">Reps</th>
                  <th className="px-4 py-3">Target Load</th>
                  <th className="px-4 py-3">Rest</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#cccccc] text-sm">
                {activePlan.exercises.map((exercise) => (
                  <tr
                    key={exercise.id}
                    onClick={() => onToggleExercise(activePlan.id, exercise.id)}
                    className={cn(
                      'transition-colors cursor-pointer',
                      exercise.completed ? 'bg-[#f4f4f4]' : 'bg-white hover:bg-[#ffb703]/10',
                    )}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        {exercise.completed ? (
                          <CheckCircle2 size={18} className="shrink-0 text-[#e60000]" />
                        ) : (
                          <Circle size={18} className="shrink-0 text-[#111111]" />
                        )}
                        <span
                          className={cn(
                            'font-bold',
                            exercise.completed ? 'line-through text-[#666666]' : 'text-[#111111]',
                          )}
                        >
                          {exercise.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#666666]">
                      {exercise.muscleGroup}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#111111]">{exercise.sets}</td>
                    <td className="px-4 py-3.5 font-bold text-[#111111]">{exercise.reps}</td>
                    <td className="px-4 py-3.5 font-semibold text-[#111111]">
                      {exercise.targetLoad}
                    </td>
                    <td className="px-4 py-3.5 text-[#666666]">
                      {exercise.restSeconds > 0 ? `${exercise.restSeconds}s` : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={cn(
                          'inline-block border border-[#111111] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider',
                          exercise.completed
                            ? 'bg-[#111111] text-white'
                            : 'bg-[#ffb703] text-[#111111]',
                        )}
                      >
                        {exercise.completed ? 'Completed' : 'Mark Done'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
