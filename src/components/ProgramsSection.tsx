import { Play } from 'lucide-react'
import { programs } from '../data/content'
import { images } from '../data/images'
import { FadeIn } from './FadeIn'
import { ProgramCard } from './ProgramCard'

export function ProgramsSection() {
  return (
    <section id="programs" className="container-site py-12 md:py-16 scroll-mt-20">
      <FadeIn>
        <h2 className="font-display text-center text-[clamp(1.7rem,4vw,2.2rem)] tracking-[0.18em] text-navy uppercase">
          Choose Your Path
        </h2>
      </FadeIn>

      <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="hide-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0">
          {programs.map((program, index) => (
            <FadeIn key={program.id} delay={index * 70} className="snap-start">
              <div id={program.id === 'nutrition' ? 'nutrition' : undefined} className={program.id === 'nutrition' ? 'scroll-mt-20' : undefined}>
                <ProgramCard {...program} />
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={160} className="min-h-[280px]">
          <article className="relative h-full min-h-[320px] overflow-hidden rounded-[1.35rem]">
            <img
              src={images.promo}
              alt="Athletes training together in a modern gym"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/35 to-navy/20" />
            <div className="relative flex h-full min-h-[320px] flex-col justify-end p-6 md:p-8">
              <button
                type="button"
                className="absolute top-1/2 left-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-navy shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-teal"
                aria-label="Play member transformation film"
              >
                <Play size={22} fill="currentColor" className="ml-0.5" />
              </button>
              <h3 className="font-display text-[clamp(1.8rem,3vw,2.4rem)] leading-[0.95] font-bold tracking-wide text-white uppercase">
                Strong Body.
                <br />
                Strong Mind.
                <br />
                Better You.
              </h3>
              <p className="mt-3 max-w-xs text-sm text-white/75">
                Watch how members rebuild strength, energy, and confidence — one session at a time.
              </p>
            </div>
          </article>
        </FadeIn>
      </div>
    </section>
  )
}
