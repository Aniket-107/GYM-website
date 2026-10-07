import { FadeIn } from './FadeIn'

const stats = [
  { value: '150K+', label: 'Happy Members' },
  { value: '98%', label: 'Success Rate' },
  { value: '25M+', label: 'Workouts Completed' },
  { value: '4.9/5', label: 'Member Rating' },
] as const

export function StatsSection() {
  return (
    <section className="container-site py-6 md:py-8">
      <FadeIn>
        <div className="relative overflow-hidden rounded-[1.75rem] bg-linear-to-br from-[#d8f3ee] via-[#eaf8f5] to-[#d3eee9] px-6 py-10 md:px-12 md:py-12">
          <div className="pointer-events-none absolute -top-16 -left-10 h-48 w-48 rounded-full border border-teal/25" />
          <div className="pointer-events-none absolute right-8 -bottom-20 h-56 w-56 rounded-full border border-teal/20" />
          <div className="pointer-events-none absolute top-8 right-[18%] h-px w-24 bg-teal/30" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <h2 className="font-display text-[clamp(2rem,5vw,3.3rem)] leading-[0.92] font-extrabold tracking-tight text-navy uppercase">
              Results That
              <br />
              Speak For
              <br />
              Themselves
            </h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-8">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-display text-[clamp(1.9rem,4vw,2.7rem)] leading-none font-extrabold text-navy">
                    {stat.value}
                  </dd>
                  <p className="mt-1.5 text-sm text-muted">{stat.label}</p>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </FadeIn>
    </section>
  )
}
