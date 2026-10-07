import { HeartPulse, LineChart, Target, Users } from 'lucide-react'
import { FadeIn } from './FadeIn'

const pillars = [
  {
    icon: Target,
    title: 'Personalized for You',
    copy: 'Custom plans tailored to your body, goals, and lifestyle.',
  },
  {
    icon: Users,
    title: 'Expert Coaches',
    copy: 'Learn from certified trainers who guide you every step.',
  },
  {
    icon: LineChart,
    title: 'Track & Improve',
    copy: 'Smart tracking tools to monitor progress and stay motivated.',
  },
  {
    icon: HeartPulse,
    title: 'Total Wellness',
    copy: 'Fitness, nutrition, and mindset — balanced for a better you.',
  },
] as const

export function ApproachSection() {
  return (
    <section id="coaching" className="container-site py-6 md:py-8 scroll-mt-20">
      <FadeIn>
        <div className="rounded-[1.75rem] bg-navy px-6 py-10 text-white md:px-10 md:py-12 lg:px-12">
          <p className="text-center text-xs font-semibold tracking-[0.22em] text-teal uppercase">
            Our Approach
          </p>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {pillars.map((item) => (
              <article key={item.title} className="text-center lg:text-left">
                <item.icon className="mx-auto text-teal lg:mx-0" size={26} strokeWidth={1.7} />
                <h3 className="mt-4 font-display text-xl tracking-wide text-white uppercase">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{item.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </FadeIn>
    </section>
  )
}
