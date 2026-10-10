import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { images } from '../data/images'
import { FadeIn } from './FadeIn'
import { useMouseEffects } from '../hooks/useMouseEffects'

export function FinalCTA() {
  const mouseRef = useMouseEffects<HTMLDivElement>()

  return (
    <section id="cta" className="container-site py-8 md:py-12 scroll-mt-20">
      <FadeIn>
        <div ref={mouseRef} className="group relative overflow-hidden rounded-[1.75rem] shadow-[0_20px_40px_-20px_rgba(12,31,43,0.5)]">
          <img
            src={images.cta}
            alt="Athlete focused during a gym workout"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          {/* Gradient overlays for depth */}
          <div className="absolute inset-0 bg-navy/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/60 to-transparent" />
          
          {/* Interactive Mouse Spotlight */}
          <div className="pointer-events-none absolute inset-0 mouse-spotlight mix-blend-screen opacity-50" />
          
          {/* Floating animated blobs */}
          <div className="pointer-events-none absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-teal/20 blur-[60px] float-slow" />
          <div className="pointer-events-none absolute top-10 right-10 h-40 w-40 rounded-full bg-teal/10 blur-[40px] float-medium" />

          <div className="relative flex min-h-[300px] flex-col items-start justify-center px-8 py-14 md:min-h-[360px] md:px-12 lg:px-16 md:w-3/4 lg:w-2/3 mouse-parallax-reverse">
            <div className="section-label mb-4">
              Ready When You Are
            </div>
            
            <h2 className="font-display max-w-xl text-[clamp(2.2rem,5.5vw,3.8rem)] leading-[0.92] font-extrabold tracking-tight text-white uppercase">
              Your Transformation
              <br />
              <span className="text-teal">Starts Today.</span>
            </h2>
            
            <p className="mt-5 max-w-md text-white/80 leading-relaxed text-sm md:text-base">
              Join thousands of members who have already transformed their bodies and lives with Diamond Pro gym. Take the first step toward a healthier, stronger you.
            </p>

            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90 font-medium">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-teal" /> 14-day free trial
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-teal" /> Cancel anytime
              </li>
            </ul>
            
            <a
              href="/#pricing"
              className="btn-shine mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-teal px-8 text-[0.95rem] font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-105 active:scale-95 hover:shadow-[0_10px_24px_-10px_rgba(230,0,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
