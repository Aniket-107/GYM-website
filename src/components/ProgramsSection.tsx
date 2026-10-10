import { ArrowRight, Play } from 'lucide-react'
import { programs } from '../data/content'
import { images } from '../data/images'
import { FadeIn } from './FadeIn'
import { cn } from '../lib/cn'
import { TiltCard } from './TiltCard'

import { Link } from 'react-router-dom'

export function ProgramCard({ title, description, meta, image, alt, id }: {
  title: string
  description: string
  meta: string
  image: string
  alt: string
  id?: string
}) {
  const linkUrl = id === 'yoga' ? '/programs/yoga-mobility' : id === 'nutrition' ? '/programs/nutrition-plans' : `/programs/${id}`

  return (
    <TiltCard className="h-full">
      <Link to={linkUrl} className="group relative w-full overflow-hidden rounded-[1rem] bg-white shadow-sm ring-1 ring-navy/5 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:ring-navy/10 flex flex-col h-full block cursor-pointer">
        {/* Image container */}
        <div className="aspect-[16/9] sm:aspect-[4/3] overflow-hidden relative">
          <img
            src={image}
            alt={alt}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>

        <div className="flex flex-col flex-1 px-4 py-4 sm:px-5 sm:py-5">
          <div className="mb-1 flex items-center justify-between gap-4">
            <span className="text-[10px] font-semibold tracking-[0.15em] text-[#e60000] uppercase">
              {meta}
            </span>
          </div>
          
          <h3 className="font-sans text-[1.15rem] font-semibold tracking-tight text-navy mb-1.5">
            {title}
          </h3>
          
          <p className="text-[0.85rem] text-muted leading-relaxed line-clamp-2">
            {description}
          </p>

          {/* Hover Interaction Arrow */}
          <div className="mt-auto pt-5 flex items-center text-[0.85rem] font-medium text-navy/40 transition-colors duration-300 group-hover:text-[#e60000]">
            <span className="mr-2">Explore</span>
            <ArrowRight size={14} className="transition-transform duration-300 ease-out group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </TiltCard>
  )
}

export function ProgramsSection() {
  return (
    <section id="programs" className="container-site py-10 md:py-20 scroll-mt-20">
      <FadeIn>
        <div className="mb-8 md:mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-3 md:gap-4">
          <div className="max-w-xl">
            <h2 className="font-display text-[clamp(1.8rem,4vw,2.75rem)] font-bold tracking-tight text-navy leading-[1.05]">
              Find your program.<br />
              <span className="text-muted">Master your discipline.</span>
            </h2>
          </div>
          <p className="text-[0.9rem] md:text-[0.95rem] text-muted max-w-sm md:text-right leading-relaxed">
            Expert-led regimens tailored for fat loss, hypertrophy, mobility, and performance nutrition.
          </p>
        </div>
      </FadeIn>

      <div className="grid items-stretch gap-6 lg:grid-cols-[1.3fr_0.9fr] xl:gap-10">
        {/* 2x2 Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {programs.map((program, index) => (
            <FadeIn key={program.id} delay={index * 100} className="flex flex-col h-full">
              <div id={program.id === 'nutrition' ? 'nutrition' : undefined} className={cn("h-full", program.id === 'nutrition' && "scroll-mt-20")}>
                <ProgramCard {...program} />
              </div>
            </FadeIn>
          ))}
        </div>

        {/* Featured Video Card */}
        <FadeIn delay={200} className="min-h-[360px] h-full">
          <TiltCard className="h-full">
            <article className="relative h-full min-h-[400px] overflow-hidden rounded-[1.25rem] group cursor-pointer shadow-md transition-shadow duration-500 hover:shadow-xl">
              <img
                src={images.promo}
                alt="Athletes training together in a modern gym"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.02]"
                loading="lazy"
              />
              {/* Elegant cinematic gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/50 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
              <div className="absolute inset-0 bg-navy/10" />

              <div className="relative flex h-full flex-col justify-between p-7 lg:p-10">
                
                <div className="flex justify-between items-start">
                  <span className="inline-flex items-center gap-2 rounded-full bg-navy/40 backdrop-blur-md px-3 py-1.5 text-[0.65rem] font-bold tracking-widest text-white uppercase ring-1 ring-white/10">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#e60000] animate-pulse" />
                    Member Story
                  </span>
                  
                  <div className="flex items-center gap-1.5 rounded-full bg-navy/40 backdrop-blur-md px-2.5 py-1 text-[0.65rem] font-semibold text-white/90 ring-1 ring-white/10">
                    3:24 MIN
                  </div>
                </div>

                <div className="mt-auto">
                  <div className="mb-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-navy shadow-lg transition-transform duration-300 ease-out group-hover:scale-110">
                      <Play size={18} fill="currentColor" className="ml-1" />
                    </div>
                  </div>

                  <h3 className="font-display text-[clamp(1.6rem,2.5vw,2rem)] leading-[1.1] font-semibold tracking-tight text-white mb-3">
                    Strong body.<br />
                    Strong mind.<br />
                    Better you.
                  </h3>
                  
                  <p className="max-w-[280px] text-[0.9rem] text-white/70 leading-relaxed font-light">
                    Watch how our members rebuild their strength, energy, and confidence — one session at a time.
                  </p>
                </div>
              </div>
            </article>
          </TiltCard>
        </FadeIn>
      </div>
    </section>
  )
}

