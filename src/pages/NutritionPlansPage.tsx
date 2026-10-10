import { Apple, ArrowLeft, Coffee, Droplets, Leaf } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'
import { images } from '../data/images'
import { FadeIn } from '../components/FadeIn'

export default function NutritionPlansPage() {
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
          src={images.nutrition}
          alt="Nutrition and Meal Planning"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-16">
          <a href="/#programs" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Programs
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              Performance<br />
              <span className="text-[#e60000]">Nutrition.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-cream/90 font-light leading-relaxed">
              Fuel your ambition. Custom meal strategies designed around your body, your goals, and your lifestyle.
            </p>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-16 md:mt-24 grid gap-12 lg:grid-cols-[1fr_350px]">
        {/* Main Content */}
        <div className="space-y-12">
          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">The Missing Link</h2>
            <p className="mt-4 text-muted leading-relaxed">
              You can train as hard as you want, but without the right fuel, your progress will stall. Our nutrition plans take the guesswork out of eating, providing you with exact macronutrient targets, grocery lists, and meal timing strategies.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Apple, text: 'Custom macro calculations' },
                { icon: Leaf, text: 'Flexible dieting approach' },
                { icon: Droplets, text: 'Hydration & micronutrients' },
                { icon: Coffee, text: 'Pre/post-workout fueling' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-navy/5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-600">
                    <item.icon size={20} />
                  </div>
                  <span className="font-medium text-navy text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </FadeIn>

          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">Nutrition Categories</h2>
            <p className="mt-4 text-muted leading-relaxed mb-6">
              Every plan is highly individualized because individual dietary needs vary wildly based on genetics, activity level, and medical history.
            </p>
            <div className="space-y-4">
              {[
                { day: 'Recomp', title: 'Body Recomposition', desc: 'Maintenance calories with high protein to build muscle while losing fat.' },
                { day: 'Cut', title: 'Aggressive Fat Loss', desc: 'Structured caloric deficits with refeed days to protect metabolism.' },
                { day: 'Bulk', title: 'Lean Mass Phase', desc: 'Controlled caloric surplus to maximize hypertrophy without excessive fat gain.' },
                { day: 'Plant-Based', title: 'Vegan / Vegetarian', desc: 'Specialized macronutrient combining to ensure complete amino acid profiles.' },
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
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">Disclaimer</h2>
            <p className="mt-4 text-muted leading-relaxed">
              We provide coaching and macronutrient guidance, not medical advice. Individual dietary needs vary. Always consult with a healthcare professional before making drastic changes to your diet, especially if you have underlying health conditions.
            </p>
          </FadeIn>
        </div>

        {/* Sidebar */}
        <aside className="h-fit rounded-2xl bg-white p-8 shadow-xl ring-1 ring-navy/5 sticky top-24">
          <h3 className="font-display text-xl font-bold uppercase tracking-tight text-navy">Plan Details</h3>
          <ul className="mt-6 space-y-4 text-sm font-medium text-navy/70">
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Check-ins</span>
              <span className="text-navy">Weekly</span>
            </li>
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Adjustments</span>
              <span className="text-navy">As needed</span>
            </li>
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Restrictions</span>
              <span className="text-navy">Fully adaptable</span>
            </li>
          </ul>
          
          <a
            href="/#pricing"
            className="btn-shine mt-8 flex w-full min-h-12 items-center justify-center rounded-full bg-[#e60000] px-6 font-semibold text-white transition-all hover:bg-red-700 hover:shadow-[0_0_20px_rgba(230,0,0,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e60000]"
          >
            Get a Nutrition Plan
          </a>
        </aside>
      </div>
    </article>
  )
}
