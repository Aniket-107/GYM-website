import { ArrowLeft, BicepsFlexed, Dumbbell, ShieldCheck, Zap } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'
import { images } from '../data/images'
import { FadeIn } from '../components/FadeIn'

export default function MuscleGainPage() {
  const [isExiting, setIsExiting] = useState(false)
  const navigate = useNavigate()

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('/#programs')
    }, 500)
  }

  return (
    <article className={cn("pb-20 transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>
      {/* Hero */}
      <section className="relative h-[60vh] min-h-[400px] w-full overflow-hidden bg-navy">
        <img
          src={images.muscleGain}
          alt="Muscle Gain Program"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-16">
          <a href="/#programs" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Programs
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              Muscle Gain<br />
              <span className="text-[#e60000]">Hypertrophy.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-cream/90 font-light leading-relaxed">
              Build functional mass, increase your strength numbers, and armor your body through structured progressive overload.
            </p>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-16 md:mt-24 grid gap-12 lg:grid-cols-[1fr_350px]">
        {/* Main Content */}
        <div className="space-y-12">
          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">Overview & Philosophy</h2>
            <p className="mt-4 text-muted leading-relaxed">
              True strength isn't built by accident. Our Muscle Gain track utilizes evidence-based hypertrophy protocols, focusing on mechanical tension, muscle damage, and metabolic stress. You'll master the big lifts while accumulating the necessary volume to trigger new muscle growth.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Dumbbell, text: 'Progressive overload tracking' },
                { icon: BicepsFlexed, text: 'Maximized hypertrophy' },
                { icon: ShieldCheck, text: 'Injury prevention focus' },
                { icon: Zap, text: 'Enhanced central nervous system' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-navy/5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e60000]/10 text-[#e60000]">
                    <item.icon size={20} />
                  </div>
                  <span className="font-medium text-navy text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </FadeIn>

          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">Example Training Split</h2>
            <p className="mt-4 text-muted leading-relaxed mb-6">
              We employ a push/pull/legs or upper/lower split depending on your training frequency to optimize recovery and muscle protein synthesis.
            </p>
            <div className="space-y-4">
              {[
                { day: 'Day 1', title: 'Lower Body Strength', desc: 'Squats, Romanian deadlifts, and heavy lower-body accessories.' },
                { day: 'Day 2', title: 'Upper Body Push', desc: 'Bench press, overhead press, and triceps isolation.' },
                { day: 'Day 3', title: 'Rest & Recover', desc: 'Active recovery and mobility work.' },
                { day: 'Day 4', title: 'Upper Body Pull', desc: 'Barbell rows, pull-ups, and biceps isolation.' },
                { day: 'Day 5', title: 'Lower Body Hypertrophy', desc: 'Higher volume leg press, lunges, and calf work.' },
              ].map((phase, i) => (
                <div key={i} className="flex gap-4 border-b border-navy/5 pb-4 last:border-0">
                  <div className="w-24 shrink-0 font-bold text-navy/40 text-sm uppercase tracking-wider">{phase.day}</div>
                  <div>
                    <div className="font-semibold text-navy">{phase.title}</div>
                    <div className="mt-1 text-sm text-muted">{phase.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </FadeIn>

          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">Recovery & Nutrition</h2>
            <p className="mt-4 text-muted leading-relaxed">
              Growth happens outside the gym. We'll guide you on achieving a slight caloric surplus, optimizing protein timing, and prioritizing sleep to ensure you're actually building the tissue you stimulate in the gym.
            </p>
          </FadeIn>
        </div>

        {/* Sidebar */}
        <aside className="h-fit rounded-2xl bg-white p-8 shadow-xl ring-1 ring-navy/5 sticky top-24">
          <h3 className="font-display text-xl font-bold uppercase tracking-tight text-navy">Program Details</h3>
          <ul className="mt-6 space-y-4 text-sm font-medium text-navy/70">
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Duration</span>
              <span className="text-navy">16 Weeks</span>
            </li>
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Frequency</span>
              <span className="text-navy">4-5x / week</span>
            </li>
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Experience</span>
              <span className="text-navy">Intermediate</span>
            </li>
          </ul>
          
          <a
            href="/#pricing"
            className="btn-shine mt-8 flex w-full min-h-12 items-center justify-center rounded-full bg-[#e60000] px-6 font-semibold text-white transition-all hover:bg-red-700 hover:shadow-[0_0_20px_rgba(230,0,0,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e60000]"
          >
            Join Program
          </a>
        </aside>
      </div>
    </article>
  )
}
