import { Droplets, Dumbbell, Flame, Footprints } from 'lucide-react'
import { useEffect, useState } from 'react'

const RADIUS = 34
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const TARGET = 78

export function ProgressCard({ className = '' }: { className?: string }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const offset = CIRCUMFERENCE * (1 - TARGET / 100)

  return (
    <aside
      className={`group w-[min(100%,220px)] rounded-[1.35rem] border border-white/70 bg-white/95 p-4 shadow-[0_18px_40px_-20px_rgb(12_31_43/0.45)] backdrop-blur-sm transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] hover:shadow-[0_24px_50px_-20px_rgb(12_31_43/0.5)] ${className}`}
      aria-label="Today's progress summary"
    >
      <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
        Today&apos;s Progress
      </p>

      <div className="mt-2 flex items-center gap-3">
        <div className="relative h-[88px] w-[88px] shrink-0">
          <svg viewBox="0 0 88 88" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="44" cy="44" r={RADIUS} fill="none" stroke="#e6f4f1" strokeWidth="7" />
            <circle
              cx="44"
              cy="44"
              r={RADIUS}
              fill="none"
              stroke="#e60000"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={mounted ? offset : CIRCUMFERENCE}
              className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-[1.1rem] leading-none font-bold text-navy">{TARGET}%</span>
            <span className="mt-0.5 text-[8px] tracking-wide text-muted uppercase">Complete</span>
          </div>
        </div>
      </div>

      <ul className="mt-3 space-y-2.5 text-[13px]">
        <Stat icon={Dumbbell} label="Workout" value="45 min" />
        <Stat icon={Flame} label="Nutrition" value="1600 kcal" />
        <Stat icon={Droplets} label="Water" value="2.3 L" />
        <Stat icon={Footprints} label="Steps" value="8,342" />
      </ul>
    </aside>
  )
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Dumbbell
  label: string
  value: string
}) {
  return (
    <li className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-muted">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-teal-light text-teal">
          <Icon size={13} strokeWidth={2.2} />
        </span>
        {label}
      </span>
      <span className="font-semibold text-navy">{value}</span>
    </li>
  )
}
