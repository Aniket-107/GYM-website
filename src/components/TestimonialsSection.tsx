import { Star } from 'lucide-react'
import { testimonials } from '../data/content'
import { FadeIn } from './FadeIn'

export function TestimonialsSection() {
  return (
    <section id="stories" className="container-site py-12 md:py-16 scroll-mt-20">
      <FadeIn>
        <p className="text-center text-xs font-semibold tracking-[0.22em] text-teal uppercase">
          Success Stories
        </p>
        <h2 className="mt-2 text-center font-display text-[clamp(1.7rem,4vw,2.2rem)] tracking-[0.14em] text-navy uppercase">
          Built by people like you
        </h2>
      </FadeIn>

      <div className="hide-scrollbar mt-8 -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {testimonials.map((item, index) => (
          <FadeIn key={item.name} delay={index * 80} className="min-w-[260px] snap-start md:min-w-0">
            <article className="h-full rounded-[1.25rem] bg-white p-5 shadow-[0_12px_32px_-20px_rgb(12_31_43/0.35)] transition-transform duration-300 hover:-translate-y-1">
              <div className="flex items-center gap-3">
                <img
                  src={item.avatar}
                  alt={`${item.name} portrait`}
                  loading="lazy"
                  className="h-11 w-11 rounded-full object-cover"
                  width={44}
                  height={44}
                />
                <div>
                  <p className="font-semibold text-navy">{item.name}</p>
                  <p className="text-xs font-medium text-teal">{item.goal}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-0.5 text-teal" aria-label={`${item.rating} out of 5 stars`}>
                {Array.from({ length: item.rating }).map((_, star) => (
                  <Star key={star} size={14} fill="currentColor" />
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">“{item.quote}”</p>
            </article>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}
