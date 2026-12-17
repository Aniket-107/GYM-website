import { useEffect, useMemo, useState } from 'react'
import { Check, CheckCircle2, Printer } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { usePlans, useRenewMembership } from '../../data/hooks'
import type { MemberSummary, PaymentMethod, Plan, RenewMembershipResult } from '../../data/types'
import { cn } from '../../lib/cn'
import { addDaysToISO, formatDisplayDate, getTodayIST } from '../../lib/dates'
import { formatINR } from '../../lib/format'
import { Button, Dialog, Input, Skeleton, useToast } from '../ui'
import { PrintableReceipt } from '../receipt/PrintableReceipt'

const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Card', 'Bank transfer']

export interface RenewDialogProps {
  member: MemberSummary | null
  open: boolean
  onClose: () => void
}

export function RenewDialog({ member, open, onClose }: RenewDialogProps) {
  const { deskUser } = useAuth()
  const { showToast } = useToast()
  const plansQuery = usePlans(true)
  const renewMutation = useRenewMembership()

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [selectedPlanId, setSelectedPlanId] = useState<string>('')
  const [startDate, setStartDate] = useState<string>(getTodayIST())
  const [amountText, setAmountText] = useState<string>('')
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [note, setNote] = useState<string>('')
  const [formError, setFormError] = useState<string | null>(null)
  const [completed, setCompleted] = useState<RenewMembershipResult | null>(null)

  const plans = useMemo(() => plansQuery.data ?? [], [plansQuery.data])

  const selectedPlan: Plan | undefined = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) ?? plans[0],
    [plans, selectedPlanId]
  )

  const today = getTodayIST()
  const recommendedStart = useMemo(() => {
    if (member?.endDate && member.endDate >= today) {
      return addDaysToISO(member.endDate, 1)
    }
    return today
  }, [member?.endDate, today])

  useEffect(() => {
    if (!open || !member) return
    setStep(1)
    setCompleted(null)
    setFormError(null)
    setMethod('UPI')
    setNote('')

    const defaultPlan =
      plans.find((p) => p.id === member.planId) ??
      plans.find((p) => p.name === 'Pro') ??
      plans[0]

    if (defaultPlan) {
      setSelectedPlanId(defaultPlan.id)
      setAmountText(String(defaultPlan.price))
    }
    setStartDate(recommendedStart)
  }, [open, member, plans, recommendedStart])

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlanId(plan.id)
    setAmountText(String(plan.price))
  }

  const calculatedEndDate = useMemo(() => {
    if (!selectedPlan || !startDate) return ''
    return addDaysToISO(startDate, selectedPlan.durationDays)
  }, [selectedPlan, startDate])

  const handleSave = async () => {
    if (!member || !selectedPlan) return
    const parsedAmount = Number(amountText)
    if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
      setFormError('Enter a valid amount in ₹.')
      return
    }
    setFormError(null)
    try {
      const result = await renewMutation.mutateAsync({
        memberId: member.id,
        planId: selectedPlan.id,
        startDate,
        amount: parsedAmount,
        method,
        note,
        staffName: deskUser?.name ?? 'Staff',
      })
      setCompleted(result)
      showToast({
        title: `${member.name} renewed`,
        description: `${selectedPlan.name} until ${formatDisplayDate(result.membership.endDate)}`,
        tone: 'success',
      })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save renewal. Try again.')
    }
  }

  const stepLabels = ['Pick a plan', 'Start date', 'Payment']

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={completed ? 'Renewal saved' : `Renew ${member?.name ?? 'member'}`}
      subtitle={
        completed
          ? 'Membership updated and receipt ready.'
          : `Step ${step} of 3 — ${stepLabels[step - 1]}`
      }
      disableClose={renewMutation.isPending}
      maxWidthClass="max-w-xl"
      headerExtra={
        !completed ? (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5" aria-label="Progress">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span
                  className={cn(
                    'inline-block h-3 w-3 border border-ink transition-colors',
                    idx === step
                      ? 'bg-brand border-brand'
                      : idx < step
                        ? 'bg-ink'
                        : 'bg-white'
                  )}
                />
                <span
                  className={cn(
                    'text-[13px] font-bold uppercase tracking-wider',
                    idx === step ? 'text-ink' : 'text-muted'
                  )}
                >
                  {stepLabels[idx - 1]}
                </span>
                {idx < 3 ? <span className="h-[2px] w-4 bg-line" aria-hidden="true" /> : null}
              </div>
            ))}
          </div>
        ) : undefined
      }
    >
      {completed ? (
        <div className="space-y-5">
          <div className="border-2 border-[#166534] bg-[#dcfce7] p-4 flex items-start gap-3 no-print">
            <CheckCircle2 size={24} className="text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-lg font-bold text-[#14532d]">
                {completed.member.name} is active until {formatDisplayDate(completed.membership.endDate)}
              </p>
              <p className="text-[15px] text-[#14532d]">
                {completed.membership.planName} ·{' '}
                {completed.payment && completed.payment.amount > 0
                  ? `${formatINR(completed.payment.amount)} received via ${completed.payment.method}`
                  : 'Free trial activated'}
              </p>
            </div>
          </div>

          {completed.payment ? (
            <PrintableReceipt
              payment={completed.payment}
              membership={completed.membership}
              mountPortal={open}
            />
          ) : null}

          <div className="flex flex-col sm:flex-row gap-3 no-print">
            {completed.payment ? (
              <Button
                variant="secondary"
                icon={<Printer size={18} />}
                onClick={() => window.print()}
              >
                Print receipt
              </Button>
            ) : null}
            <Button variant="primary" fullWidth onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      ) : step === 1 ? (
        <div className="space-y-4">
          {plansQuery.isLoading ? (
            <div className="grid gap-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <div className="grid gap-3">
              {plans.map((plan) => {
                const selected = selectedPlan?.id === plan.id
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    className={cn(
                      'w-full text-left border-2 p-4 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4',
                      selected
                        ? 'border-ink bg-sand/70 ring-2 ring-ink'
                        : 'border-line bg-white hover:border-ink'
                    )}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-2xl font-extrabold uppercase text-ink">
                          {plan.name}
                        </span>
                        <span className="border border-ink bg-white px-2 py-0.5 text-[13px] font-bold">
                          {plan.durationDays} days
                        </span>
                      </div>
                      <p className="mt-1 text-[14px] text-muted">
                        {plan.features.join(' · ')}
                      </p>
                    </div>
                    <div className="flex sm:block items-baseline gap-2 sm:text-right shrink-0">
                      <p className="font-display text-2xl font-extrabold text-ink">
                        {plan.price === 0 ? 'Free' : formatINR(plan.price)}
                      </p>
                      <p className="text-[13px] text-muted">{plan.periodLabel}</p>
                      {selected ? (
                        <span className="mt-1 inline-flex items-center gap-1 text-[13px] font-bold text-ink">
                          <Check size={14} /> Selected
                        </span>
                      ) : null}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!selectedPlan}
              onClick={() => setStep(2)}
            >
              Next: Start date
            </Button>
          </div>
        </div>
      ) : step === 2 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
            <Button
              size="sm"
              variant={startDate === today ? 'secondary' : 'outline'}
              onClick={() => setStartDate(today)}
            >
              Today ({formatDisplayDate(today)})
            </Button>
            {member?.endDate && member.endDate >= today ? (
              <Button
                size="sm"
                variant={startDate === recommendedStart ? 'secondary' : 'outline'}
                onClick={() => setStartDate(recommendedStart)}
              >
                Day after current ends ({formatDisplayDate(recommendedStart)})
              </Button>
            ) : null}
          </div>

          <Input
            label="Plan start date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />

          <div className="border-2 border-ink bg-sand p-4">
            <p className="text-[14px] font-bold uppercase tracking-wider text-muted">
              New end date ({selectedPlan?.name}, {selectedPlan?.durationDays} days)
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold text-ink">
              Ends on {formatDisplayDate(calculatedEndDate)}
            </p>
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              variant="primary"
              disabled={!startDate}
              onClick={() => setStep(3)}
            >
              Next: Payment
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {formError ? (
            <div role="alert" className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark">
              {formError}
            </div>
          ) : null}

          <Input
            label="Amount received (₹)"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={amountText}
            onChange={(e) => setAmountText(e.target.value)}
          />

          <div>
            <p className="mb-1.5 text-[15px] font-semibold text-ink">Payment method</p>
            <div className="grid grid-cols-2 gap-2.5">
              {PAYMENT_METHODS.map((item) => {
                const active = method === item
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMethod(item)}
                    className={cn(
                      'min-h-[48px] border-2 px-3 py-2 text-base font-bold transition-colors cursor-pointer',
                      active
                        ? 'border-ink bg-ink text-white'
                        : 'border-ink bg-white text-ink hover:bg-sand'
                    )}
                  >
                    {item}
                  </button>
                )
              })}
            </div>
          </div>

          <Input
            label="Note (optional)"
            placeholder="e.g. Paid via GPay, UTR ending 4421"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="border border-line bg-bg px-3.5 py-2.5 text-[15px]">
            Renewing <strong>{selectedPlan?.name}</strong> from{' '}
            <strong>{formatDisplayDate(startDate)}</strong> to{' '}
            <strong>{formatDisplayDate(calculatedEndDate)}</strong>.
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
            <Button
              variant="secondary"
              onClick={() => setStep(2)}
              disabled={renewMutation.isPending}
            >
              Back
            </Button>
            <Button
              variant="primary"
              size="lg"
              loading={renewMutation.isPending}
              onClick={() => void handleSave()}
            >
              Renew and save
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  )
}
