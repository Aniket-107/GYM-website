import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
} from 'lucide-react'
import { FadeIn } from '../components/FadeIn'
import { cn } from '../lib/cn'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/useAuth'
import type { SupabasePlanRow } from '../types/supabaseMember'

const DEFAULT_CONTACT_INFO = {
  gymName: 'Diamond Pro Gym',
  phone: '+91 98201 11000',
  address: '2nd Floor, Zenith Arcade, Linking Road, Bandra West, Mumbai 400050',
}

export default function PlanDetailsPage() {
  const { planId } = useParams<{ planId: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [plan, setPlan] = useState<SupabasePlanRow | null>(null)
  const [contactInfo, setContactInfo] = useState(DEFAULT_CONTACT_INFO)
  const [loading, setLoading] = useState(Boolean(planId))
  const [error, setError] = useState<string | null>(null)
  const [isExiting, setIsExiting] = useState(false)
  const [reloadTick, setReloadTick] = useState(0)

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setReloadTick((t) => t + 1)
  }

  useEffect(() => {
    if (!planId) return
    let active = true

    const loadPlan = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('plans')
          .select(
            'id, name, price, duration_days, period_label, features, active, featured, created_at, updated_at',
          )
          .eq('id', planId)
          .eq('active', true)
          .maybeSingle<SupabasePlanRow>()

        if (!active) return
        if (fetchError) {
          setError(`Unable to load plan details: ${fetchError.message}`)
          setPlan(null)
        } else {
          setPlan(data ?? null)
          setError(null)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Network error while loading plan details.')
        setPlan(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadPlan()

    return () => {
      active = false
    }
  }, [planId, reloadTick])

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true

    const loadGymSettings = async () => {
      const { data } = await supabase
        .from('gym_settings')
        .select('gym_name, phone, address')
        .eq('id', 1)
        .maybeSingle<{ gym_name: string; phone: string; address: string }>()

      if (!active || !data) return
      setContactInfo({
        gymName: data.gym_name || DEFAULT_CONTACT_INFO.gymName,
        phone: data.phone || DEFAULT_CONTACT_INFO.phone,
        address: data.address || DEFAULT_CONTACT_INFO.address,
      })
    }

    void loadGymSettings()

    return () => {
      active = false
    }
  }, [isAuthenticated])

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('/#pricing')
    }, 300)
  }

  if (loading) {
    return (
      <article className="pb-20 min-h-screen bg-cream">
        <div className="container-site pt-28 pb-12 flex flex-col items-center justify-center min-h-[50vh]">
          <Loader2 size={32} className="animate-spin text-[#e60000]" />
          <p className="mt-4 text-sm font-semibold text-navy">Loading membership plan...</p>
        </div>
      </article>
    )
  }

  if (error) {
    return (
      <article className="pb-20 min-h-screen bg-cream">
        <div className="container-site pt-28 pb-12">
          <div className="mx-auto max-w-lg rounded-[2rem] bg-white p-8 text-center shadow-lg">
            <AlertCircle size={32} className="mx-auto text-[#e60000]" />
            <h1 className="mt-4 font-display text-3xl font-bold uppercase text-navy">
              Could Not Load Plan
            </h1>
            <p className="mt-2 text-sm text-muted">{error}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-full bg-[#e60000] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#b30000] cursor-pointer"
              >
                <RefreshCw size={15} />
                Retry
              </button>
              <Link
                to="/#pricing"
                className="inline-flex items-center gap-2 rounded-full border-2 border-navy px-6 py-2.5 text-sm font-semibold text-navy hover:bg-sand"
              >
                Back to Pricing
              </Link>
            </div>
          </div>
        </div>
      </article>
    )
  }

  if (!plan) {
    return (
      <article className="pb-20 min-h-screen bg-cream">
        <div className="container-site pt-28 pb-12">
          <div className="mx-auto max-w-lg rounded-[2rem] bg-white p-8 text-center shadow-lg">
            <h1 className="font-display text-3xl font-bold uppercase text-navy">Plan Not Found</h1>
            <p className="mt-2 text-sm text-muted">
              This membership plan may no longer be active or the link is invalid.
            </p>
            <Link
              to="/#pricing"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-[#e60000]"
            >
              <ArrowLeft size={16} />
              View Active Plans
            </Link>
          </div>
        </div>
      </article>
    )
  }

  const features = Array.isArray(plan.features) ? plan.features : []

  return (
    <article
      className={cn(
        'pb-20 min-h-screen bg-cream transition-opacity duration-300',
        isExiting ? 'opacity-0' : 'opacity-100',
      )}
    >
      <div className="container-site pt-28 pb-12">
        <a
          href="/#pricing"
          onClick={handleBack}
          className="mb-10 inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-[#e60000] transition-colors cursor-pointer uppercase tracking-wider"
        >
          <ArrowLeft size={16} /> Back to Pricing
        </a>

        <div className="grid gap-16 lg:grid-cols-[1fr_430px] items-start">
          {/* Main Content Area */}
          <div className="space-y-16">
            <FadeIn>
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="text-sm font-bold tracking-[0.2em] text-[#e60000] uppercase">
                    Diamond Pro Gym Membership
                  </span>
                  {plan.featured && (
                    <span className="rounded-full bg-navy px-3 py-0.5 text-[10px] font-bold tracking-widest text-white uppercase">
                      Most Popular
                    </span>
                  )}
                </div>
                <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-navy uppercase leading-[1.05]">
                  {plan.name}{' '}
                  <span className="text-navy/35 block mt-2">{plan.duration_days} Days</span>
                </h1>

                <p className="mt-6 text-lg text-muted max-w-2xl leading-relaxed">
                  Visit or contact our front desk to enroll in the {plan.name} plan (₹
                  {Number(plan.price).toLocaleString('en-IN')} {plan.period_label}). Once our team
                  confirms your registration and payment, you can activate your online Member Portal
                  account.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={100}>
              <div className="border-t-2 border-navy/10 pt-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wide text-navy mb-8">
                  What&apos;s Included
                </h2>
                {features.length > 0 ? (
                  <div className="grid gap-0 border-y border-navy/10 divide-y divide-navy/10">
                    {features.map((feature, i) => (
                      <div
                        key={i}
                        className="flex gap-5 py-6 px-2 sm:px-4 transition-colors hover:bg-white/40"
                      >
                        <div className="mt-0.5 shrink-0 text-[#e60000]">
                          <CheckCircle2 size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                          <h4 className="font-bold text-navy text-lg">{feature}</h4>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted">
                    Full Diamond Pro Gym facility access and coaching support included for{' '}
                    {plan.duration_days} days.
                  </p>
                )}
              </div>
            </FadeIn>
          </div>

          {/* Sidebar: Contact Info */}
          <FadeIn delay={200}>
            <div className="sticky top-28 overflow-hidden rounded-[2rem] bg-navy p-8 md:p-9 text-white shadow-[0_20px_50px_-12px_rgba(12,31,43,0.5)]">
              <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#e60000]/20 blur-3xl" />

              <div className="relative z-10">
                <h3 className="font-display text-lg font-bold uppercase tracking-widest mb-6 border-b border-white/10 pb-4 text-white/90">
                  Contact Info
                </h3>

                <div className="space-y-5 text-sm text-white/85">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <Phone className="shrink-0 text-[#e60000] mt-0.5" size={18} />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                        Front Desk Phone
                      </p>
                      <a
                        href={`tel:${contactInfo.phone.replace(/[^+\d]/g, '')}`}
                        className="mt-1 inline-block text-base font-bold text-white hover:text-[#ffb703] transition-colors"
                      >
                        {contactInfo.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <MapPin className="shrink-0 text-[#e60000] mt-0.5" size={18} />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                        Club Address
                      </p>
                      <p className="mt-1 font-medium leading-relaxed text-white">
                        {contactInfo.gymName}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/75">
                        {contactInfo.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <Clock className="shrink-0 text-[#e60000] mt-0.5" size={18} />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                        Front Desk Hours
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-white/85">
                        Mon – Fri: 6:00 AM – 10:00 PM
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/85">
                        Sat – Sun: 8:00 AM – 8:00 PM
                      </p>
                    </div>
                  </div>
                </div>

                <a
                  href={`tel:${contactInfo.phone.replace(/[^+\d]/g, '')}`}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#e60000] py-3.5 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#b30000]"
                >
                  <Phone size={15} />
                  Call Front Desk
                </a>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </article>
  )
}
