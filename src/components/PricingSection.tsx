import { Check, Zap, Crown, Rocket } from 'lucide-react'
import { pricingPlans } from '../data/content'
import { FadeIn } from './FadeIn'
import { cn } from '../lib/cn'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TiltCard } from './TiltCard'

const planIcons = [Rocket, Zap, Crown]

const annualDiscounts = [null, '₹2,239', '₹4,559']

export function PricingSection() {
  const [annual, setAnnual] = useState(false)
  const [isAnimatingOut, setIsAnimatingOut] = useState(false)

  const handleToggle = (toAnnual: boolean) => {
    if (toAnnual === annual || isAnimatingOut) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      setAnnual(toAnnual)
      return
    }

    setIsAnimatingOut(true)

    setTimeout(() => {
      setAnnual(toAnnual)
      setTimeout(() => {
        setIsAnimatingOut(false)
      }, 30)
    }, 150)
  }

  return (
    <section id="pricing" className="container-site py-6 md:py-10 scroll-mt-20">
      <FadeIn>
        <div className="text-center mb-10">
          <div className="section-label mb-3 mx-auto w-fit">Pricing</div>
          <h2 className="font-display text-[clamp(1.9rem,4.5vw,2.6rem)] tracking-[0.14em] text-navy uppercase">
            Start free. <span className="gradient-text">Upgrade when ready.</span>
          </h2>
          <p className="mt-3 text-muted max-w-xs mx-auto text-sm">No credit card required. Cancel anytime.</p>

          {/* Billing toggle */}
          <div className="mt-6 inline-flex items-center gap-3 rounded-full bg-sand p-1.5">
            <button
              type="button"
              onClick={() => handleToggle(false)}
              className={cn(
                'rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 active:scale-95 hover:scale-105',
                !annual ? 'bg-white text-navy shadow-sm' : 'text-muted hover:text-navy'
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => handleToggle(true)}
              className={cn(
                'relative rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 active:scale-95 hover:scale-105',
                annual ? 'bg-white text-navy shadow-sm' : 'text-muted hover:text-navy'
              )}
            >
              Annual
              <span className="absolute -top-2.5 -right-2 rounded-full bg-teal px-1.5 py-0.5 text-[9px] font-bold text-white leading-none">
                -20%
              </span>
            </button>
          </div>
        </div>
      </FadeIn>

      <div className="mt-4 grid gap-5 md:grid-cols-3 md:items-start">
        {pricingPlans.map((plan, index) => {
          const PlanIcon = planIcons[index]
          const annualPrice = annualDiscounts[index]

          return (
            <FadeIn key={plan.name} delay={index * 90}>
              <TiltCard className="h-full">
                <div
                  className={cn(
                    "h-full transition-all duration-150 ease-in-out",
                    isAnimatingOut ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
                  )}
                  style={{ transitionDelay: isAnimatingOut ? '0ms' : `${index * 30}ms` }}
                >
                  <article
                    className={cn(
                      'group relative h-full flex flex-col rounded-[1.35rem] p-6 transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02]',
                      plan.featured
                        ? 'bg-navy text-white shadow-[0_24px_50px_-16px_rgb(12_31_43/0.6)] hover:shadow-[0_32px_60px_-16px_rgb(12_31_43/0.8)]'
                        : 'bg-white text-navy shadow-[0_12px_32px_-16px_rgb(12_31_43/0.25)] hover:shadow-[0_20px_40px_-16px_rgb(12_31_43/0.3)]',
                    )}
                  >
                    {/* Popular badge */}
                    {plan.featured && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-teal px-4 py-1 text-[11px] font-bold tracking-wider text-white uppercase shadow-md">
                        Most Popular
                      </div>
                    )}

                    {/* Decorative gradient corner */}
                    {plan.featured && (
                      <div className="pointer-events-none absolute top-0 right-0 h-32 w-32 rounded-tr-[1.35rem] overflow-hidden">
                        <div className="absolute -top-8 -right-8 h-24 w-24 rounded-full bg-teal/15 blur-xl" />
                      </div>
                    )}

                    {/* Icon */}
                    <div className={cn(
                      'mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6',
                      plan.featured ? 'bg-teal/20 text-teal' : 'bg-navy/8 text-navy'
                    )}>
                      <PlanIcon size={20} strokeWidth={1.8} />
                    </div>

                    <h3 className="font-display text-xl tracking-wide uppercase">{plan.name}</h3>

                    {/* Price */}
                    <div className="mt-3">
                      {annual && annualPrice ? (
                        <div>
                          <p className="font-display text-4xl font-extrabold">
                            {annualPrice}
                            <span className={cn('ml-1 text-sm font-medium tracking-normal', plan.featured ? 'text-white/55' : 'text-muted')}>
                              / month
                            </span>
                          </p>
                          <p className={cn('mt-0.5 text-xs', plan.featured ? 'text-white/50' : 'text-muted')}>
                            Billed annually · Save 20%
                          </p>
                        </div>
                      ) : (
                        <p className="font-display text-4xl font-extrabold">
                          {plan.price}
                          <span className={cn('ml-1 text-sm font-medium tracking-normal', plan.featured ? 'text-white/55' : 'text-muted')}>
                            {plan.period}
                          </span>
                        </p>
                      )}
                    </div>

                    {/* Divider */}
                    <div className={cn('my-5 h-px', plan.featured ? 'bg-white/10' : 'bg-navy/8')} />

                    <ul className="space-y-3 text-sm flex-1">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <div className={cn(
                            'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full',
                            plan.featured ? 'bg-teal/20' : 'bg-teal-light'
                          )}>
                            <Check size={11} className="text-teal" strokeWidth={2.5} />
                          </div>
                          <span className={plan.featured ? 'text-white/80' : 'text-muted'}>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      to={`/plans/${plan.name.toLowerCase()}/${annual ? 'annual' : 'monthly'}`}
                      className={cn(
                        'btn-shine mt-6 inline-flex min-h-11 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal hover:scale-105',
                        plan.featured
                          ? 'bg-teal text-white hover:bg-teal-dark hover:shadow-[0_8px_20px_-8px_rgba(230,0,0,0.6)]'
                          : 'bg-navy text-white hover:bg-navy-soft hover:shadow-[0_8px_20px_-8px_rgba(17,17,17,0.5)]',
                      )}
                    >
                      {plan.featured ? 'Start Pro — Most Popular' : 'Get Started'}
                    </Link>
                  </article>
                </div>
              </TiltCard>
            </FadeIn>
          )
        })}
      </div>

      {/* Trust note */}
      <FadeIn delay={300}>
        <p className="mt-6 text-center text-xs text-muted">
          🔒 All plans include SSL encryption, GDPR compliance, and a{' '}
          <span className="font-semibold text-navy">30-day money-back guarantee</span>.
        </p>
      </FadeIn>
    </section>
  )
}
