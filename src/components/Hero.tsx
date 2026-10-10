import { FadeIn } from './FadeIn'
import { useMouseEffects } from '../hooks/useMouseEffects'
import { ArrowRight } from 'lucide-react'

export function Hero() {
  const mouseRef = useMouseEffects<HTMLElement>()

  return (
    <section ref={mouseRef} className="relative overflow-hidden bg-cream pt-28 pb-0 md:pt-36 min-h-[90vh] flex flex-col justify-between">
      {/* Background Spotlight */}
      <div className="pointer-events-none absolute inset-0 mouse-spotlight transition-opacity duration-300 opacity-30" />
      
      {/* Main Content */}
      <div className="container-site grid items-center gap-10 lg:grid-cols-2 relative z-10 flex-1">
        
        {/* Left Column - Text */}
        <FadeIn className="pt-10 pb-20 lg:pr-10">
          <h1 className="font-display uppercase text-[clamp(2.8rem,7vw,7rem)] leading-[0.88] font-bold tracking-normal text-navy">
            PAIN IS <br />
            <span className="text-[#e60000]">TEMPORARY.</span><br />
            PRIDE IS FOREVER.
          </h1>
          
          <div className="mt-10 flex flex-col gap-6">
            <div className="h-[2px] w-12 bg-navy/20" />
            <p className="max-w-md text-[1.05rem] leading-[1.6] text-navy/70 font-medium">
              Every rep has a purpose. Every session builds a stronger version of you.
            </p>
          </div>

          <div className="mt-12">
            <a
              href="#pricing"
              className="group inline-flex min-h-[56px] items-center justify-center gap-3 bg-[#e60000] px-10 text-[0.9rem] font-bold tracking-[0.15em] text-white uppercase transition-all duration-300 hover:bg-navy hover:-translate-y-1 hover:shadow-lg"
            >
              ENTER THE GYM
              <ArrowRight size={16} className="transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
            </a>
          </div>
        </FadeIn>

        {/* Right Column - Cutout Image */}
        <FadeIn delay={140} className="relative h-full flex items-end justify-center lg:justify-end -mb-1 mouse-parallax-reverse">
          <img
            src="/hero_statue.png"
            alt="Muscular classical statue"
            className="w-full max-w-[550px] object-contain lg:scale-105 lg:origin-bottom pointer-events-none transition-transform duration-500 ease-out drop-shadow-[0_20px_40px_rgba(17,17,17,0.3)]"
          />
        </FadeIn>
      </div>

      {/* Bottom Bar Marquee */}
      <div className="w-full bg-navy text-white overflow-hidden py-3.5 relative z-20 border-t-2 border-teal transition-colors duration-500 hover:bg-black">
        <div className="flex w-max marquee-track">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-12 px-6 font-sans text-[0.95rem] font-semibold tracking-wider">
              <span>Training</span>
              <span className="text-white text-[0.6rem] opacity-70">▲</span>
              <span>Cardio Zone</span>
              <span className="text-white text-[0.6rem] opacity-70">▲</span>
              <span>Weight Management</span>
              <span className="text-white text-[0.6rem] opacity-70">▲</span>
              <span>Nutrition Guidance</span>
              <span className="text-white text-[0.6rem] opacity-70">▲</span>
              <span>Muscle Gain</span>
              <span className="text-white text-[0.6rem] opacity-70">▲</span>
              <span>Transformation Programs</span>
              <span className="text-white text-[0.6rem] opacity-70">▲</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
