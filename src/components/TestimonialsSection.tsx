import { Quote, Star } from 'lucide-react'
import { testimonials } from '../data/content'
import { FadeIn } from './FadeIn'

// Extended testimonials for a richer display
const extendedTestimonials = [
  ...testimonials,
  {
    name: 'Alex Rivera',
    goal: 'Cut 12% body fat in 3 months',
    quote: "I've tried countless apps — none come close to the personal touch and real accountability Diamond Pro gym provides.",
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Sophie Kim',
    goal: 'First marathon at 42',
    quote: 'The training plans adapted to my schedule every single week. I crossed that finish line and cried happy tears.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Marcus Johnson',
    goal: 'Gained 8kg of lean muscle',
    quote: 'Progress analytics are insane. I could see exactly what was working and double down on it.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  },
] as const

const marqueeItems = [...extendedTestimonials, ...extendedTestimonials]

export function TestimonialsSection() {
  return (
    <section id="stories" className="py-12 md:py-16 scroll-mt-20 overflow-hidden">
      <div className="container-site">
        <FadeIn>
          <div className="text-center mb-10">
            <div className="section-label mb-3 mx-auto w-fit">Success Stories</div>
            <h2 className="font-display text-[clamp(1.9rem,4.5vw,2.6rem)] tracking-[0.14em] text-navy uppercase">
              Built by people like <span className="gradient-text">you</span>
            </h2>
            <p className="mt-3 text-muted max-w-sm mx-auto text-sm">
              Real transformations from real members — across all fitness levels and life stages.
            </p>
          </div>
        </FadeIn>
      </div>

      {/* Scrolling marquee row */}
      <div className="relative">
        {/* Gradient fades */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-24 bg-gradient-to-r from-cream to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l from-cream to-transparent" />

        <div className="flex gap-5 marquee-track" style={{ width: 'max-content' }}>
          {marqueeItems.map((item, index) => (
            <article
              key={`${item.name}-${index}`}
              className="relative w-[300px] shrink-0 overflow-hidden rounded-[1.25rem] bg-white p-5 shadow-[0_8px_24px_-12px_rgb(12_31_43/0.25)] transition-transform duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_-14px_rgb(12_31_43/0.35)]"
            >
              {/* Quote icon */}
              <Quote size={22} className="text-teal/20 mb-3" fill="currentColor" />

              <p className="text-sm leading-relaxed text-muted mb-4">"{item.quote}"</p>

              {/* Stars */}
              <div className="flex gap-0.5 mb-4" aria-label={`${item.rating} out of 5 stars`}>
                {Array.from({ length: item.rating }).map((_, star) => (
                  <Star key={star} size={13} fill="#f0b429" className="text-[#f0b429]" />
                ))}
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={item.avatar}
                  alt={`${item.name} portrait`}
                  loading="lazy"
                  className="h-10 w-10 rounded-full object-cover border-2 border-teal-light"
                  width={40}
                  height={40}
                />
                <div>
                  <p className="font-semibold text-navy text-sm">{item.name}</p>
                  <p className="text-[11px] font-medium text-teal">{item.goal}</p>
                </div>
              </div>

              {/* Accent bottom line */}
              <div className="absolute bottom-0 left-0 h-[2px] w-12 bg-gradient-to-r from-teal to-transparent" />
            </article>
          ))}
        </div>
      </div>

      {/* Featured testimonial */}
      <div className="container-site mt-8">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[1.75rem] bg-navy px-6 py-10 md:px-12 md:py-12">
            <div className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-teal/8 blur-3xl" />
            <div className="relative grid items-center gap-8 md:grid-cols-[auto_1fr]">
              <div className="flex flex-col items-center gap-3">
                <img
                  src={testimonials[1].avatar}
                  alt={testimonials[1].name}
                  className="h-20 w-20 rounded-full object-cover border-3 border-teal/40 shadow-xl"
                  width={80}
                  height={80}
                />
                <div className="text-center">
                  <p className="font-semibold text-white text-sm">{testimonials[1].name}</p>
                  <p className="text-xs text-teal">{testimonials[1].goal}</p>
                </div>
              </div>
              <div>
                <Quote size={36} className="text-teal/25 mb-3" fill="currentColor" />
                <p className="text-lg text-white/85 leading-relaxed italic max-w-2xl">
                  "{testimonials[1].quote}"
                </p>
                <div className="mt-4 flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} fill="#f0b429" className="text-[#f0b429]" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
