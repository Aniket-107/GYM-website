import { ArrowLeft, Utensils, Apple, CheckCircle, Brain } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'
import { FadeIn } from '../components/FadeIn'

export default function ElenaRodriguezPage() {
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
          src="https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=1600&q=80"
          alt="Elena Rodriguez"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-16">
          <a href="/#coaches" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Coaches
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              Elena Rodriguez<br />
              <span className="text-emerald-400">Nutrition Specialist.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-cream/90 font-light leading-relaxed">
              Registered Dietitian focused on sustainable eating without extreme diets.
            </p>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-16 md:mt-24 grid gap-12 lg:grid-cols-[1fr_350px]">
        {/* Main Content */}
        <div className="space-y-12">
          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">About Elena</h2>
            <p className="mt-4 text-muted leading-relaxed">
              Elena holds a Master's degree in Clinical Nutrition and has helped hundreds of clients transform their relationship with food. She rejects crash diets in favor of habit-based coaching that seamlessly integrates into your busy lifestyle.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Utensils, text: 'Custom Meal Planning' },
                { icon: Brain, text: 'Behavioral Psychology' },
                { icon: Apple, text: 'Registered Dietitian' },
                { icon: CheckCircle, text: 'Sustainable Habits' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-navy/5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                    <item.icon size={20} />
                  </div>
                  <span className="font-medium text-navy text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </FadeIn>

          <FadeIn>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy">Nutrition Philosophy</h2>
            <p className="mt-4 text-muted leading-relaxed">
              "Food is fuel, but it's also culture, family, and joy. You don't have to give up the foods you love to reach your goals. We'll build a framework where all foods can fit."
            </p>
          </FadeIn>
        </div>

        {/* Sidebar */}
        <aside className="h-fit rounded-2xl bg-white p-8 shadow-xl ring-1 ring-navy/5 sticky top-24">
          <h3 className="font-display text-xl font-bold uppercase tracking-tight text-navy">Coach Details</h3>
          <ul className="mt-6 space-y-4 text-sm font-medium text-navy/70">
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Specialty</span>
              <span className="text-navy">Clinical Nutrition</span>
            </li>
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Availability</span>
              <span className="text-navy">Mon, Wed, Fri</span>
            </li>
            <li className="flex justify-between border-b border-navy/5 pb-4">
              <span>Consultations</span>
              <span className="text-navy">Online & In-Person</span>
            </li>
          </ul>
          
          <a
            href="/#pricing"
            className="btn-shine mt-8 flex w-full min-h-12 items-center justify-center rounded-full bg-[#e60000] px-6 font-semibold text-white transition-all hover:bg-red-700 hover:shadow-[0_0_20px_rgba(230,0,0,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e60000]"
          >
            Train with Elena
          </a>
        </aside>
      </div>
    </article>
  )
}
