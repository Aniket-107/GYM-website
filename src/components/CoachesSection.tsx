import { FadeIn } from './FadeIn'
import { Link } from 'react-router-dom'

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.6" />
    <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
  </svg>
)

const TwitterIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[14px] w-[14px]" fill="currentColor" stroke="none">
    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
  </svg>
)

const coaches = [
  {
    name: 'Sarah Jenkins',
    role: 'Head of Strength',
    image: 'https://images.unsplash.com/photo-1548690312-e3b507d8c110?auto=format&fit=crop&w=600&q=80',
    bio: 'Former Olympian with 10+ years helping athletes build foundational strength.',
  },
  {
    name: 'Marcus Thorne',
    role: 'Mobility & Yoga',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80',
    bio: 'Specializes in functional movement and injury prevention for all ages.',
  },
  {
    name: 'Elena Rodriguez',
    role: 'Nutrition Specialist',
    image: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=600&q=80',
    bio: 'Registered Dietitian focused on sustainable eating without extreme diets.',
  },
  {
    name: 'David Chen',
    role: 'Conditioning Coach',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80',
    bio: 'HIIT expert who knows exactly how to push you past your perceived limits.',
  }
]

export function CoachesSection() {
  return (
    <section id="coaches" className="container-site py-12 md:py-16 scroll-mt-20">
      <FadeIn>
        <div className="text-center mb-10">
          <div className="section-label mb-3 mx-auto w-fit">Expert Guidance</div>
          <h2 className="font-display text-[clamp(1.9rem,4vw,2.4rem)] tracking-[0.14em] text-navy uppercase">
            Meet Your <span className="gradient-text">Coaches</span>
          </h2>
          <p className="mt-3 text-muted max-w-lg mx-auto text-sm">
            Our elite team of certified professionals is here to guide, motivate, and celebrate every milestone with you.
          </p>
        </div>
      </FadeIn>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {coaches.map((coach, index) => (
          <FadeIn key={coach.name} delay={index * 100}>
            <article className="group relative overflow-hidden rounded-[1.35rem] bg-white shadow-sm border border-navy/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_16px_40px_-16px_rgba(12,31,43,0.3)]">
              <Link to={`/coaches/${coach.name.toLowerCase().replace(' ', '-')}`} className="absolute inset-0 z-10">
                <span className="sr-only">View {coach.name}'s profile</span>
              </Link>
              {/* Image Container */}
              <div className="aspect-[4/5] overflow-hidden relative">
                <img 
                  src={coach.image} 
                  alt={coach.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent opacity-80" />
                
                {/* Info Overlay */}
                <div className="absolute bottom-0 left-0 w-full p-5 text-white transform transition-transform duration-300">
                  <h3 className="font-display text-xl tracking-wide uppercase font-bold">{coach.name}</h3>
                  <p className="text-teal font-semibold text-xs mt-0.5 uppercase tracking-wider">{coach.role}</p>
                  
                  {/* Expanded content on hover */}
                  <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-in-out">
                    <div className="overflow-hidden">
                      <p className="mt-3 text-xs text-white/80 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                        {coach.bio}
                      </p>
                      
                      {/* Socials */}
                      <div className="mt-4 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200">
                        <a href="#" className="relative z-20 h-7 w-7 rounded-full bg-white/20 flex items-center justify-center hover:bg-teal hover:text-navy transition-colors">
                          <InstagramIcon />
                        </a>
                        <a href="#" className="relative z-20 h-7 w-7 rounded-full bg-white/20 flex items-center justify-center hover:bg-teal hover:text-navy transition-colors">
                          <TwitterIcon />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}
