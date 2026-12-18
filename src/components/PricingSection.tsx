import { AlertCircle, Check, Crown, RefreshCw, Rocket, Zap } from 'lucide-react'
import { FadeIn } from './FadeIn'
import { cn } from '../lib/cn'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TiltCard } from './TiltCard'
import { supabase } from '../lib/supabaseClient'
import type { SupabasePlanRow } from '../types/supabaseMember'

const planIcons = [Rocket, Zap, Crown]

type BillingFilter = 'all' | 'monthly' | 'annual'

function isAnnualPlan(plan: SupabasePlanRow): boolean {
  const label = `${plan.name} ${plan.period_label}`.toLowerCase()
  return plan.duration_days >= 180 || label.includes('year') || label.includes('annual')
}

export function PricingSection() {
  const [plans, setPlans] = useState<SupabasePlanRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<BillingFilter>('all')
  const [reloadTick, setReloadTick] = useState(0)

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setReloadTick((t) => t + 1)
  }

  useEffect(() => {
    let active = true

    const loadPlans = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('plans')
          .select(
            'id, name, price, duration_days, period_label, features, active, featured, created_at, updated_at',
          )
          .eq('active', true)
          .order('price', { ascending: true })
          .returns<SupabasePlanRow[]>()

        if (!active) return
        if (fetchError) {
          setError(`Unable to load membership plans: ${fetchError.message}`)
        } else {
          setPlans(data ?? [])
          setError(null)
        }
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : 'Network error while loading membership plans.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadPlans()

    return () => {
      active = false
    }
  }, [reloadTick])

  const hasMonthly = plans.some((p) => !isAnnualPlan(p))
  const hasAnnual = plans.some((p) => isAnnualPlan(p))
  const showBillingFilter = hasMonthly && hasAnnual

  const visiblePlans =
    !showBillingFilter || filter === 'all'
      ? plans
      : plans.filter((p) => (filter === 'annual' ? isAnnualPlan(p) : !isAnnualPlan(p)))

  return (
    <section id="pricing" className="container-site py-6 md:py-10 scroll-mt-20">
      <FadeIn>
        <div className="text-center mb-10">
          <div className="section-label mb-3 mx-auto w-fit">Pricing</div>
          <h2 className="font-display text-[clamp(1.9rem,4.5vw,2.6rem)] tracking-[0.14em] text-navy uppercase">
            Start strong. <span className="gradient-text">Choose your plan.</span>
          </h2>
          <p className="mt-3 text-muted max-w-md mx-auto text-sm">
            Transparent Diamond Pro Gym memberships with full coaching and facility options.
          </p>

          {/* Billing filter (shown when both monthly and annual plans are active) */}
          {showBillingFilter && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-sand p-1.5">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={cn(
                  'rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 active:scale-95 hover:scale-105 cursor-pointer',
                  filter === 'all' ? 'bg-white text-navy shadow-sm' : 'text-muted hover:text-navy',
                )}
              >
                All Plans
              </button>
              <button
                type="button"
                onClick={() => setFilter('monthly')}
                className={cn(
                  'rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 active:scale-95 hover:scale-105 cursor-pointer',
                  filter === 'monthly'
                    ? 'bg-white text-navy shadow-sm'
                    : 'text-muted hover:text-navy',
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setFilter('annual')}
                className={cn(
                  'rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 active:scale-95 hover:scale-105 cursor-pointer',
                  filter === 'annual'
                    ? 'bg-white text-navy shadow-sm'
                    : 'text-muted hover:text-navy',
                )}
              >
                Annual
              </button>
            </div>
          )}
        </div>
      </FadeIn>

      {loading ? (
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-96 animate-pulse rounded-[1.35rem] bg-white p-6 shadow-[0_12px_32px_-16px_rgb(12_31_43/0.15)]"
            >
              <div className="h-11 w-11 rounded-xl bg-sand" />
              <div className="mt-5 h-6 w-2/3 rounded bg-sand" />
              <div className="mt-4 h-10 w-1/2 rounded bg-sand" />
              <div className="my-6 h-px bg-sand" />
              <div className="space-y-3">
                <div className="h-4 w-5/6 rounded bg-sand" />
                <div className="h-4 w-4/6 rounded bg-sand" />
                <div className="h-4 w-3/4 rounded bg-sand" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mx-auto max-w-lg rounded-[1.35rem] bg-white p-8 text-center shadow-[0_12px_32px_-16px_rgb(12_31_43/0.25)]">
          <AlertCircle size={32} className="mx-auto text-teal" />
          <h3 className="mt-3 font-display text-2xl font-bold uppercase text-navy">
            Could Not Load Plans
          </h3>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal cursor-pointer"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : visiblePlans.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-[1.35rem] bg-white p-8 text-center shadow-[0_12px_32px_-16px_rgb(12_31_43/0.2)]">
          <p className="font-display text-xl font-bold uppercase text-navy">
            No Active Membership Plans Available
          </p>
          <p className="mt-2 text-sm text-muted">
            Please check back soon or contact Diamond Pro Gym for membership options.
          </p>
        </div>
      ) : (
        <div
          className={cn(
            'mt-4 grid gap-5 md:items-start',
            visiblePlans.length === 1
              ? 'mx-auto max-w-md grid-cols-1'
              : visiblePlans.length === 2
                ? 'mx-auto max-w-3xl md:grid-cols-2'
                : 'md:grid-cols-3',
          )}
        >
          {visiblePlans.map((plan, index) => {
            const PlanIcon = planIcons[index % planIcons.length]
            const features = Array.isArray(plan.features) ? plan.features : []

            return (
              <FadeIn key={plan.id} delay={index * 90}>
                <TiltCard className="h-full">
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
                    <div
                      className={cn(
                        'mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6',
                        plan.featured ? 'bg-teal/20 text-teal' : 'bg-navy/8 text-navy',
                      )}
                    >
                      <PlanIcon size={20} strokeWidth={1.8} />
                    </div>

                    <h3 className="font-display text-xl tracking-wide uppercase">{plan.name}</h3>

                    {/* Price */}
                    <div className="mt-3">
                      <p className="font-display text-4xl font-extrabold">
                        ₹{Number(plan.price).toLocaleString('en-IN')}
                        <span
                          className={cn(
                            'ml-1 text-sm font-medium tracking-normal',
                            plan.featured ? 'text-white/55' : 'text-muted',
                          )}
                        >
                          {plan.period_label}
                        </span>
                      </p>
                      <p
                        className={cn(
                          'mt-0.5 text-xs',
                          plan.featured ? 'text-white/50' : 'text-muted',
                        )}
                      >
                        {plan.duration_days} days validity
                      </p>
                    </div>

                    {/* Divider */}
                    <div className={cn('my-5 h-px', plan.featured ? 'bg-white/10' : 'bg-navy/8')} />

                    <ul className="space-y-3 text-sm flex-1">
                      {features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <div
                            className={cn(
                              'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full',
                              plan.featured ? 'bg-teal/20' : 'bg-teal-light',
                            )}
                          >
                            <Check size={11} className="text-teal" strokeWidth={2.5} />
                          </div>
                          <span className={plan.featured ? 'text-white/80' : 'text-muted'}>
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      to={`/plans/${plan.id}`}
                      className={cn(
                        'btn-shine mt-6 inline-flex min-h-11 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal hover:scale-105',
                        plan.featured
                          ? 'bg-teal text-white hover:bg-teal-dark hover:shadow-[0_8px_20px_-8px_rgba(230,0,0,0.6)]'
                          : 'bg-navy text-white hover:bg-navy-soft hover:shadow-[0_8px_20px_-8px_rgba(17,17,17,0.5)]',
                      )}
                    >
                      {plan.featured ? `Explore ${plan.name}` : 'View Plan Details'}
                    </Link>
                  </article>
                </TiltCard>
              </FadeIn>
            )
          })}
        </div>
      )}

      {/* Trust note */}
      <FadeIn delay={300}>
        <p className="mt-6 text-center text-xs text-muted">
          🔒 Diamond Pro Gym memberships include{' '}
          <span className="font-semibold text-navy">verified coaching & facility access</span>.
        </p>
      </FadeIn>
    </section>
  )
}
