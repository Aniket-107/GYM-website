import { ArrowRight } from 'lucide-react'
import { images } from '../data/images'
import { FadeIn } from './FadeIn'
import { ProgressCard } from './ProgressCard'

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-10 md:pb-14">
      <div className="pointer-events-none absolute -top-24 right-[-8%] h-[420px] w-[420px] rounded-full bg-teal/15 blur-3xl" />
      <div className="container-site grid items-center gap-10 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pt-8">
        <FadeIn>
          <h1 className="font-display text-[clamp(3.1rem,9vw,5.6rem)] leading-[0.88] font-extrabold tracking-tight text-navy uppercase">
            Stronger
            <br />
            <span className="text-teal">Every Day.</span>
          </h1>
          <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-muted md:text-lg">
            Personalized training. Smarter nutrition.
            <br className="hidden sm:block" /> Real results that last.
          </p>
          <a
            href="#pricing"
            className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-6 text-[0.95rem] font-semibold text-white transition-all hover:bg-navy-soft hover:shadow-[0_10px_24px_-12px_rgb(12_31_43/0.7)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            Start Your Journey
            <ArrowRight size={16} />
          </a>
          <div className="mt-7 flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {images.avatars.map((src) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="h-8 w-8 rounded-full border-2 border-cream object-cover"
                  width={32}
                  height={32}
                />
              ))}
            </div>
            <p className="max-w-[14rem] text-sm leading-snug text-muted">
              Join <span className="font-semibold text-navy">150K+</span> members transforming their lives
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={120} className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute top-[6%] right-[4%] h-[86%] w-[78%] organic-frame bg-teal/35" />
          <div className="absolute top-[12%] right-[10%] h-[72%] w-[62%] organic-frame bg-teal/20 blur-[2px]" />
          <div className="relative mx-auto aspect-[4/5] max-h-[560px] w-[min(100%,420px)] overflow-hidden organic-frame bg-sand">
            <img
              src={images.hero}
              alt="Athlete training with a dumbbell in a bright studio"
              className="h-full w-full object-cover object-[center_18%]"
            />
          </div>
          <ProgressCard className="relative z-10 mx-auto -mt-16 sm:absolute sm:right-0 sm:bottom-6 sm:mx-0 sm:mt-0 lg:-right-1" />
        </FadeIn>
      </div>
    </section>
  )
}
