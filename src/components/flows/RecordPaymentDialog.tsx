import { useEffect, useState } from 'react'
import { useRecordPayment } from '../../data/hooks'
import type { MemberSummary, PaymentMethod } from '../../data/types'
import { cn } from '../../lib/cn'
import { formatDisplayDate, getTodayIST } from '../../lib/dates'
import { formatINR } from '../../lib/format'
import { Button, Dialog, Input, useToast } from '../ui'

const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Card', 'Bank transfer']

export interface RecordPaymentDialogProps {
  member: MemberSummary | null
  open: boolean
  onClose: () => void
}

export function RecordPaymentDialog({ member, open, onClose }: RecordPaymentDialogProps) {
  const { showToast } = useToast()
  const recordMutation = useRecordPayment()

  const [amount, setAmount] = useState<string>('')
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [note, setNote] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open && member) {
      setAmount(
        member.currentMembership?.pricePaid && member.currentMembership.pricePaid > 0
          ? String(member.currentMembership.pricePaid)
          : '2799'
      )
      setMethod('UPI')
      setNote('')
      setError(null)
    }
  }, [open, member])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!member) return
    const num = Number(amount)
    if (!amount.trim() || Number.isNaN(num) || num <= 0) {
      setError('Enter an amount greater than ₹0.')
      return
    }
    setError(null)
    try {
      await recordMutation.mutateAsync({
        memberId: member.id,
        amount: Math.round(num),
        method,
        membershipId: member.currentMembership?.id ?? null,
        note,
      })
      showToast({
        title: `Recorded ${formatINR(num)} (${method})`,
        description: `For ${member.name}`,
        tone: 'success',
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record payment.')
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Record payment"
      subtitle={member ? `${member.name} · ${member.phone}` : undefined}
      disableClose={recordMutation.isPending}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {error ? (
          <div role="alert" className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark">
            {error}
          </div>
        ) : null}

        <Input
          label="Amount (₹)"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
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

        <div className="border border-line bg-bg px-3.5 py-2.5 text-[14px] text-muted">
          Payment date is stamped automatically by the server as{' '}
          <span className="font-bold text-ink">{formatDisplayDate(getTodayIST())}</span>.
        </div>

        <Input
          label="Note (optional)"
          placeholder="e.g. Balance for personal training"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={recordMutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={recordMutation.isPending}>
            Save payment
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
