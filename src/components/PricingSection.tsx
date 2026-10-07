import { Check } from 'lucide-react'
import { pricingPlans } from '../data/content'
import { FadeIn } from './FadeIn'
import { cn } from '../lib/cn'

export function PricingSection() {
  return (
    <section id="pricing" className="container-site py-6 md:py-10 scroll-mt-20">
      <FadeIn>
        <p className="text-center text-xs font-semibold tracking-[0.22em] text-teal uppercase">
          Pricing
        </p>
        <h2 className="mt-2 text-center font-display text-[clamp(1.7rem,4vw,2.2rem)] tracking-[0.14em] text-navy uppercase">
          Start free. Upgrade when ready.
        </h2>
      </FadeIn>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {pricingPlans.map((plan, index) => (
          <FadeIn key={plan.name} delay={index * 80}>
            <article
              className={cn(
                'flex h-full flex-col rounded-[1.35rem] p-6 transition-transform duration-300 hover:-translate-y-1',
                plan.featured
                  ? 'bg-navy text-white shadow-[0_20px_40px_-20px_rgb(12_31_43/0.55)]'
                  : 'bg-white text-navy shadow-[0_12px_32px_-20px_rgb(12_31_43/0.3)]',
              )}
            >
              <h3 className="font-display text-xl tracking-wide uppercase">{plan.name}</h3>
              <p className="mt-3 font-display text-4xl font-extrabold">
                {plan.price}
                <span
                  className={cn(
                    'ml-1 text-sm font-medium tracking-normal',
                    plan.featured ? 'text-white/60' : 'text-muted',
                  )}
                >
                  {plan.period}
                </span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check
                      size={16}
                      className={plan.featured ? 'mt-0.5 text-teal' : 'mt-0.5 text-teal-dark'}
                    />
                    <span className={plan.featured ? 'text-white/80' : 'text-muted'}>{feature}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#cta"
                className={cn(
                  'mt-6 inline-flex min-h-11 items-center justify-center rounded-full text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal',
                  plan.featured
                    ? 'bg-teal text-navy hover:bg-teal-dark hover:text-white'
                    : 'bg-navy text-white hover:bg-navy-soft',
                )}
              >
                {plan.featured ? 'Start Pro' : 'Get Started'}
              </a>
            </article>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}
