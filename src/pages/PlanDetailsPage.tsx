import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { pricingPlans } from '../data/content'
import { ArrowLeft, CheckCircle2, Shield, CreditCard, Calendar } from 'lucide-react'
import { FadeIn } from '../components/FadeIn'
import { cn } from '../lib/cn'

const annualDiscounts: Record<string, string | null> = {
  starter: null,
  pro: '₹2,239',
  elite: '₹4,559'
}

const annualTotals: Record<string, string | null> = {
  starter: null,
  pro: '₹26,868',
  elite: '₹54,708'
}

const featureDescriptions: Record<string, string> = {
  'Guided starter plan': 'A curated introductory routine to build momentum.',
  'Habit tracker': 'Daily tracking tools to keep you consistent.',
  'Community access': 'Join our exclusive member community for support.',
  'Personalized training': 'Workouts tailored specifically to your body and goals.',
  'Nutrition coaching': 'Expert guidance on macros, timing, and fuel.',
  'Progress analytics': 'Track your strength gains and body composition.',
  'Weekly check-ins': 'Accountability and adjustments every week.',
  '1:1 coach pairing': 'A dedicated expert assigned exclusively to your success.',
  'Custom meal design': 'Fully personalized meal plans updated as you progress.',
  'Priority support': 'Direct, front-of-the-line access to your coaching team.'
}

export default function PlanDetailsPage() {
  const { planId, billing } = useParams<{ planId: string; billing: string }>()
  const navigate = useNavigate()
  const [isExiting, setIsExiting] = useState(false)

  // Find the plan based on planId param
  const plan = pricingPlans.find(p => p.name.toLowerCase() === planId)
  const isAnnual = billing === 'annual'
  const annualPrice = plan ? annualDiscounts[plan.name.toLowerCase()] : null
  const annualTotal = plan ? annualTotals[plan.name.toLowerCase()] : null

  // If plan not found, return to home
  useEffect(() => {
    if (!plan) {
      navigate('/')
    }
  }, [plan, navigate])

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('/#pricing')
    }, 500)
  }

  if (!plan) return null

  return (
    <article className={cn("pb-20 min-h-screen bg-cream transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>
      <div className="container-site pt-28 pb-12">
        <a href="/#pricing" onClick={handleBack} className="mb-10 inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-[#e60000] transition-colors cursor-pointer uppercase tracking-wider">
          <ArrowLeft size={16} /> Back to Pricing
        </a>
        
        <div className="grid gap-16 lg:grid-cols-[1fr_420px] items-start">
          {/* Main Content Area */}
          <div className="space-y-16">
            <FadeIn>
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="text-sm font-bold tracking-[0.2em] text-[#e60000] uppercase">
                    Your {plan.name} Membership
                  </span>
                  {plan.featured && (
                    <span className="rounded-full bg-navy px-3 py-0.5 text-[10px] font-bold tracking-widest text-white uppercase">
                      Most Popular
                    </span>
                  )}
                </div>
                <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-navy uppercase leading-[1.05]">
                  {plan.name} <span className="text-navy/30 block mt-2">{plan.name === 'Starter' ? 'Trial' : isAnnual ? 'Annual' : 'Monthly'}</span>
                </h1>
                
                <p className="mt-6 text-lg text-muted max-w-2xl leading-relaxed">
                  {plan.name === 'Starter' && "Begin your fitness journey with our 14-day free trial. Build momentum with full access to guided starter programs, habit tracking, and community support."}
                  {plan.name === 'Pro' && "Take your training to the next level. This plan provides personalized coaching, in-depth analytics, and weekly check-ins to ensure you hit your targets."}
                  {plan.name === 'Elite' && "The ultimate hybrid coaching experience. Benefit from 1:1 coach pairing, custom meal design, and priority support for maximum, uncompromising results."}
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={100}>
              <div className="border-t-2 border-navy/10 pt-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wide text-navy mb-8">
                  What's Included
                </h2>
                <div className="grid gap-0 border-y border-navy/10 divide-y divide-navy/10">
                  {plan.features.map((feature, i) => (
                    <div key={i} className="flex gap-5 py-6 px-2 sm:px-4 transition-colors hover:bg-white/40">
                      <div className="mt-0.5 shrink-0 text-[#e60000]">
                        <CheckCircle2 size={24} strokeWidth={2.5} />
                      </div>
                      <div>
                        <h4 className="font-bold text-navy text-lg">{feature}</h4>
                        {featureDescriptions[feature] && (
                          <p className="mt-1 text-sm text-muted/90 leading-relaxed max-w-lg">{featureDescriptions[feature]}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
          </div>

          {/* Sidebar: Billing Summary */}
          <FadeIn delay={200}>
            <div className="sticky top-28 overflow-hidden rounded-[2rem] bg-navy p-8 md:p-10 text-white shadow-[0_20px_50px_-12px_rgba(12,31,43,0.5)]">
              {/* Decorative background element */}
              <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#e60000]/20 blur-3xl" />
              
              <div className="relative z-10">
                <h3 className="font-display text-lg font-bold uppercase tracking-widest mb-8 border-b border-white/10 pb-5 text-white/90">
                  Membership Billing Summary
                </h3>
                
                <div className="mb-8">
                  {isAnnual && annualPrice ? (
                    <div className="space-y-3">
                      <div className="flex items-end gap-2">
                        <span className="font-display text-5xl md:text-6xl font-extrabold text-white leading-none">{annualPrice}</span>
                        <span className="text-white/60 mb-1.5 font-medium">/ month</span>
                      </div>
                      <div className="inline-block rounded-md bg-[#e60000] px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-white shadow-sm">
                        Save 20% Annually
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-end gap-2">
                      <span className="font-display text-5xl md:text-6xl font-extrabold text-white leading-none">{plan.price}</span>
                      <span className="text-white/60 mb-1.5 font-medium">{plan.period}</span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-5 mb-10 text-sm text-white/80 bg-white/5 rounded-2xl p-6 border border-white/10 backdrop-blur-sm">
                  {plan.name === 'Starter' ? (
                    <div className="flex gap-4 items-start">
                      <Shield className="shrink-0 text-[#e60000] mt-0.5" size={20} />
                      <span className="leading-relaxed">Includes a 14-day free trial. No credit card required. Upgrade anytime.</span>
                    </div>
                  ) : isAnnual && annualTotal ? (
                    <>
                      <div className="flex gap-4 items-start">
                        <Calendar className="shrink-0 text-[#e60000] mt-0.5" size={20} />
                        <span className="leading-relaxed"><strong>Billed Annually:</strong> {annualTotal} charged upfront for the entire year.</span>
                      </div>
                      <div className="flex gap-4 items-start">
                        <CreditCard className="shrink-0 text-[#e60000] mt-0.5" size={20} />
                        <span className="leading-relaxed">Renews automatically every 12 months until cancelled.</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex gap-4 items-start">
                        <Calendar className="shrink-0 text-[#e60000] mt-0.5" size={20} />
                        <span className="leading-relaxed"><strong>Billed Monthly:</strong> {plan.price} charged every month.</span>
                      </div>
                      <div className="flex gap-4 items-start">
                        <CreditCard className="shrink-0 text-[#e60000] mt-0.5" size={20} />
                        <span className="leading-relaxed">Renews automatically every month until cancelled.</span>
                      </div>
                    </>
                  )}
                </div>
                
                <button
                  onClick={() => alert('Demo checkout flow.')}
                  className="group relative flex w-full h-14 items-center justify-center overflow-hidden rounded-full bg-[#e60000] font-bold uppercase tracking-widest text-white transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-red-900/30"
                >
                  <span className="relative z-10">Proceed to Checkout</span>
                  <div className="absolute inset-0 z-0 bg-gradient-to-r from-red-700 to-[#e60000] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </button>
                
                <p className="mt-6 text-center text-[11px] font-medium text-white/40 tracking-wide uppercase">
                  🔒 SSL encrypted · 30-day guarantee
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </article>
  )
}
