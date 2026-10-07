import { ArrowRight } from 'lucide-react'
import { images } from '../data/images'
import { FadeIn } from './FadeIn'

export function FinalCTA() {
  return (
    <section id="cta" className="container-site py-8 md:py-12 scroll-mt-20">
      <FadeIn>
        <div className="relative overflow-hidden rounded-[1.75rem]">
          <img
            src={images.cta}
            alt="Athlete focused during a gym workout"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-navy/78" />
          <div className="relative flex min-h-[280px] flex-col items-start justify-center px-6 py-12 md:min-h-[300px] md:px-12 lg:px-16">
            <h2 className="font-display max-w-xl text-[clamp(2rem,5vw,3.4rem)] leading-[0.92] font-extrabold tracking-tight text-white uppercase">
              Your Transformation
              <br />
              Starts Today.
            </h2>
            <p className="mt-4 max-w-md text-white/75">
              Take the first step toward a healthier,
              <br className="hidden sm:block" /> stronger, and happier you.
            </p>
            <a
              href="#pricing"
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-teal px-6 font-semibold text-navy transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Get Started Free
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </FadeIn>
    </section>
  )
}
