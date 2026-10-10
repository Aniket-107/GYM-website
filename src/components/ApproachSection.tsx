import { HeartPulse, LineChart, Target, Users } from 'lucide-react'
import { FadeIn } from './FadeIn'
import { useMouseEffects } from '../hooks/useMouseEffects'

const pillars = [
  {
    icon: Target,
    title: 'Personalized',
    copy: 'Custom plans tailored to your body, goals, and lifestyle — no cookie-cutter templates.',
  },
  {
    icon: Users,
    title: 'Expert Coaches',
    copy: 'Learn from certified trainers who guide you every step of the journey.',
  },
  {
    icon: LineChart,
    title: 'Track & Improve',
    copy: 'Smart tracking tools to monitor progress and stay motivated week over week.',
  },
  {
    icon: HeartPulse,
    title: 'Total Wellness',
    copy: 'Fitness, nutrition, and mindset — balanced holistically for a better you.',
  },
] as const

export function ApproachSection() {
  const mouseRef = useMouseEffects<HTMLDivElement>()
  
  return (
    <section id="coaching" className="container-site py-12 md:py-16 lg:py-24 scroll-mt-20">
      <FadeIn>
        <div ref={mouseRef} className="relative overflow-hidden bg-navy px-6 py-10 sm:py-16 text-white md:px-16 md:py-24 border-t-4 border-[#e60000]">
          {/* Mouse Spotlight */}
          <div className="pointer-events-none absolute inset-0 mouse-spotlight transition-opacity duration-300 opacity-60" />
          
          {/* Header */}
          <div className="mb-10 sm:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6 sm:gap-8 border-b border-white/10 pb-8 sm:pb-12">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <span className="h-[2px] w-6 sm:w-8 bg-[#e60000]" />
                <span className="font-sans text-[0.7rem] sm:text-[0.75rem] font-bold tracking-[0.2em] text-[#e60000] uppercase">
                  Our Approach
                </span>
              </div>
              <h2 className="font-display text-[clamp(2.2rem,6vw,4.5rem)] leading-[0.9] font-bold tracking-normal text-white uppercase">
                Science Meets<br />Simplicity.
              </h2>
            </div>
            <p className="max-w-xs text-[0.85rem] sm:text-[0.95rem] leading-[1.6] text-white/60 font-sans md:text-right">
              Four pillars that separate Diamond Pro Gym from every other fitness platform you've tried before.
            </p>
          </div>

          {/* Pillars grid */}
          <div className="flex flex-col sm:grid sm:gap-x-8 sm:gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((item, i) => (
              <article
                key={item.title}
                className={`group relative flex flex-col h-full py-6 sm:py-0 ${
                  i !== 0 ? 'border-t border-white/10 transition-colors duration-500 group-hover:border-[#e60000]/50 sm:border-0' : ''
                } ${i === 0 ? 'pt-0' : ''} ${i === pillars.length - 1 ? 'pb-0' : ''}`}
              >
                <div className="mb-3 sm:mb-6 flex items-center justify-between">
                  <span className="font-display text-[1.25rem] sm:text-[1.5rem] font-bold text-white/20 leading-none">
                    0{i + 1}
                  </span>
                  <item.icon className="text-[#e60000]" size={22} strokeWidth={2} />
                </div>

                <div className="hidden sm:block mb-4 h-px w-full bg-white/10 transition-colors duration-500 group-hover:bg-[#e60000]/50" />

                <h3 className="font-display text-[1.1rem] sm:text-[1.25rem] font-bold tracking-[0.05em] text-white uppercase leading-tight mb-2 sm:mb-3">
                  {item.title}
                </h3>
                <p className="text-[0.85rem] sm:text-[0.9rem] leading-[1.6] text-white/60 font-sans">
                  {item.copy}
                </p>
              </article>
            ))}
          </div>
        </div>
      </FadeIn>
    </section>
  )
}
