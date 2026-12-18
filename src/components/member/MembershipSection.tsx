import { Calendar, CheckCircle2, CreditCard, QrCode, RefreshCw, ShieldCheck } from 'lucide-react'
import type { MemberProfile, MembershipInfo } from '../../data/memberData'

interface MembershipSectionProps {
  member: MemberProfile
  membership: MembershipInfo
  onToggleAutoRenew: () => void
}

export function MembershipSection({
  member,
  membership,
  onToggleAutoRenew,
}: MembershipSectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.9fr]">
        {/* Membership Details Card */}
        <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4 border-b-2 border-[#111111] pb-4 sm:pb-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
                Active Subscription
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#111111]">
                {membership.planName} Membership
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#666666]">{membership.priceLabel}</p>
            </div>
            <span className="border-2 border-[#111111] bg-[#ffb703] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#111111]">
              {membership.status}
            </span>
          </div>

          {/* Dates & Billing Grid */}
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="border border-[#111111] bg-[#f4f4f4] p-4">
              <dt className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                <Calendar size={14} className="text-[#e60000]" />
                Start Date
              </dt>
              <dd className="mt-1.5 font-display text-2xl font-bold text-[#111111]">
                {membership.startDate}
              </dd>
            </div>

            <div className="border border-[#111111] bg-[#f4f4f4] p-4">
              <dt className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                <Calendar size={14} className="text-[#e60000]" />
                Expiry Date
              </dt>
              <dd className="mt-1.5 font-display text-2xl font-bold text-[#111111]">
                {membership.expiryDate}
              </dd>
            </div>

            <div className="border border-[#111111] bg-[#f4f4f4] p-4">
              <dt className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                <CreditCard size={14} className="text-[#111111]" />
                Billing Cycle
              </dt>
              <dd className="mt-1.5 font-display text-2xl font-bold text-[#111111]">
                {membership.billingCycle}
              </dd>
            </div>

            <div className="border border-[#111111] bg-[#f4f4f4] p-4">
              <dt className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                <RefreshCw size={14} className="text-[#111111]" />
                Auto-Renewal
              </dt>
              <dd className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-2xl font-bold text-[#111111]">
                  {membership.autoRenew ? 'Enabled' : 'Disabled'}
                </span>
                <button
                  type="button"
                  onClick={onToggleAutoRenew}
                  className="min-h-[36px] border border-[#111111] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                >
                  {membership.autoRenew ? 'Turn Off' : 'Turn On'}
                </button>
              </dd>
            </div>
          </dl>

          {/* Benefits List */}
          <div className="mt-6 border-t border-[#cccccc] pt-5">
            <h3 className="font-display text-xl font-bold uppercase tracking-wide text-[#111111]">
              Included Membership Benefits
            </h3>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {membership.benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 border border-[#111111]/20 bg-white p-3 text-xs font-medium text-[#111111]"
                >
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#e60000]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Digital Gym Access Pass */}
        <section className="flex flex-col justify-between border-2 border-[#111111] bg-[#111111] p-4 sm:p-6 text-white shadow-[4px_4px_0px_0px_#e60000] sm:shadow-[6px_6px_0px_0px_#e60000]">
          <div>
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ffb703]">
                  Diamond Pro Gym
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase tracking-wide text-white">
                  Digital Access Pass
                </h3>
              </div>
              <ShieldCheck size={28} className="text-[#e60000]" />
            </div>

            <div className="mt-6 border-2 border-white/20 bg-white p-5 text-center text-[#111111]">
              <div className="mx-auto grid h-32 w-32 place-items-center border-2 border-[#111111] bg-[#f4f4f4]">
                <QrCode size={88} strokeWidth={1.6} className="text-[#111111]" />
              </div>
              <p className="mt-3 font-display text-xl font-bold tracking-widest uppercase text-[#111111]">
                {membership.memberCode}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
                Scan at Main Turnstile
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-white/15 pt-4 text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-white/60 shrink-0">Cardholder</span>
              <span className="font-bold text-white truncate">{member.name}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-white/60 shrink-0">Member ID</span>
              <span className="font-bold text-[#ffb703] truncate">{member.id}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-white/60 shrink-0">Next Billing Date</span>
              <span className="font-bold text-white">{membership.nextBillingDate}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
