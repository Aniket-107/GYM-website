import { useEffect, useRef, useState } from 'react'
import { FadeIn } from './FadeIn'
import { useMouseEffects } from '../hooks/useMouseEffects'
import { TiltCard } from './TiltCard'

const stats = [
  { value: 150, suffix: 'K+', label: 'Happy Members', description: 'Worldwide community' },
  { value: 98, suffix: '%', label: 'Success Rate', description: 'Members who hit their goal' },
  { value: 25, suffix: 'M+', label: 'Workouts Done', description: 'Across all programs' },
  { value: 4.9, suffix: '/5', label: 'Member Rating', description: 'App Store average' },
] as const

function AnimatedCounter({ target, suffix, started }: { target: number; suffix: string; started: boolean }) {
  const [count, setCount] = useState(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!started) return
    const duration = 2000
    const startTime = performance.now()
    const isDecimal = target % 1 !== 0

    const update = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = isDecimal
        ? Math.round(eased * target * 10) / 10
        : Math.floor(eased * target)
      setCount(current)
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(update)
      }
    }

    rafRef.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafRef.current)
  }, [started, target])

  return (
    <span>
      {count}
      {suffix}
    </span>
  )
}

export function StatsSection() {
  const [started, setStarted] = useState(false)
  const mouseRef = useMouseEffects<HTMLDivElement>()

  useEffect(() => {
    const el = mouseRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="container-site py-12 md:py-16">
      <FadeIn>
        <div ref={mouseRef} className="relative overflow-hidden bg-navy text-white px-6 py-14 md:px-16 md:py-20">
          {/* Subtle background texture/grid */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)]" />
          
          {/* Mouse Spotlight */}
          <div className="pointer-events-none absolute inset-0 mouse-spotlight transition-opacity duration-300 opacity-60" />

          <div className="relative grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] z-10">
            {/* Left: Heading */}
            <div>
              <div className="inline-flex items-center gap-2 text-[#e60000] font-display text-lg font-bold tracking-widest uppercase mb-4">
                <span className="text-white/40">//</span> Our Impact
              </div>
              <h2 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.95] font-extrabold tracking-tight uppercase">
                Results That
                <br />
                Speak For
                <br />
                <span className="text-[#e60000]">Themselves</span>
              </h2>
              <p className="mt-5 max-w-sm text-[0.95rem] text-white/60 leading-relaxed">
                Real numbers from real members. No vanity metrics — just proof that the Diamond Pro gym method works. 
                <span className="block mt-2 text-[0.75rem] text-white/40">* Sample figures for demonstration.</span>
              </p>
            </div>

            {/* Right: Stats grid */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-12 z-10 relative">
              {stats.map((stat) => (
                <TiltCard key={stat.label} className="h-full">
                  <div className="h-full group relative border-l-2 border-white/10 pl-6 transition-colors duration-500 hover:border-[#e60000]">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="font-display text-[clamp(3rem,5vw,4rem)] leading-[0.85] font-extrabold tracking-tight text-white">
                      <AnimatedCounter target={stat.value} suffix={stat.suffix} started={started} />
                    </dd>
                    <p className="mt-4 text-[0.9rem] font-bold tracking-widest text-white/90 uppercase">{stat.label}</p>
                    <p className="mt-1.5 text-[0.85rem] text-white/50">{stat.description}</p>
                  </div>
                </TiltCard>
              ))}
            </dl>
          </div>
        </div>
      </FadeIn>
    </section>
  )
}
