import { ArrowLeft, Activity, HeartPulse, Sparkles, Move } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'
import { FadeIn } from '../components/FadeIn'

export default function MarcusThornePage() {
  const [isExiting, setIsExiting] = useState(false)
  const navigate = useNavigate()

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('/#coaches')
    }, 500)
  }

  return (
    <article className={cn("pb-20 transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>
      {/* Hero */}
      <section className="relative h-[60vh] min-h-[400px] w-full overflow-hidden bg-navy">
        <img
          src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1600&q=80"
          alt="Marcus Thorne"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-16">
          <a href="/#coaches" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Coaches
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              Marcus Thorne<br />
              <span className="text-teal-400">Mobility & Yoga.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-cream/90 font-light leading-relaxed">
              Specializes in functional movement and injury prevention for all ages.
            </p>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-16 md:mt-24 grid gap-12 lg:grid-cols-[1fr_350px]">
        {/* Main Content */}
        <div className="space-y-12">
          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">About Marcus</h2>
            <p className="mt-4 text-muted leading-relaxed">
              With a background in martial arts and advanced yoga therapeutics, Marcus helps clients unlock their full range of motion. His sessions blend breathwork, dynamic stretching, and isometric holds to release tension and build resilient joints.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Move, text: 'Functional Range Conditioning' },
                { icon: HeartPulse, text: 'Injury Rehabilitation' },
                { icon: Sparkles, text: 'Mindfulness & Breathwork' },
                { icon: Activity, text: 'Joint Health Optimization' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-navy/5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-500/10 text-teal-600">
                    <item.icon size={20} />
                  </div>
                  <span className="font-medium text-navy text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </FadeIn>

          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">Training Philosophy</h2>
            <p className="mt-4 text-muted leading-relaxed">
              "True strength is useless without the mobility to express it safely. We train the nervous system as much as we train the muscles to create effortless, pain-free movement."
            </p>
          </FadeIn>
        </div>

        {/* Sidebar */}
        <aside className="h-fit rounded-2xl bg-white p-8 shadow-xl ring-1 ring-navy/5 sticky top-24">
          <h3 className="font-display text-xl font-bold uppercase tracking-tight text-navy">Coach Details</h3>
          <ul className="mt-6 space-y-4 text-sm font-medium text-navy/70">
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Specialty</span>
              <span className="text-navy">Yoga Therapeutics</span>
            </li>
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Availability</span>
              <span className="text-navy">Tue - Sat</span>
            </li>
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Experience</span>
              <span className="text-navy">Master Level</span>
            </li>
          </ul>
          
          <a
            href="/#pricing"
            className="btn-shine mt-8 flex w-full min-h-12 items-center justify-center rounded-full bg-[#e60000] px-6 font-semibold text-white transition-all hover:bg-red-700 hover:shadow-[0_0_20px_rgba(230,0,0,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e60000]"
          >
            Train with Marcus
          </a>
        </aside>
      </div>
    </article>
  )
}
