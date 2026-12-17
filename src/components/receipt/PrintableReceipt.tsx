import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useSettings } from '../../data/hooks'
import type { Membership, Payment } from '../../data/types'
import { formatDateTimeIST, formatDisplayDate } from '../../lib/dates'
import { formatINR } from '../../lib/format'

export interface PrintableReceiptProps {
  payment: Payment
  membership?: Membership | null
  mountPortal?: boolean
}

function ReceiptSheet({
  payment,
  membership,
  gymName,
  gymPhone,
  gymAddress,
}: {
  payment: Payment
  membership?: Membership | null
  gymName: string
  gymPhone: string
  gymAddress: string
}) {
  return (
    <div className="border-2 border-ink bg-white p-6 text-ink space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4">
        <div>
          <p className="font-display text-3xl font-extrabold uppercase tracking-tight leading-none">
            {gymName}
          </p>
          <p className="mt-1.5 text-[14px] text-muted max-w-sm">{gymAddress}</p>
          <p className="text-[14px] font-semibold text-ink">{gymPhone}</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[13px] font-bold uppercase tracking-wider text-muted">
            Payment Receipt
          </p>
          <p className="mt-1 font-mono text-[14px] font-bold text-ink">{payment.id}</p>
          <p className="text-[14px] text-muted">{formatDateTimeIST(payment.createdAt)}</p>
        </div>
      </div>

      {payment.cancelled ? (
        <div className="border-2 border-brand bg-brand-light/70 p-3 text-[15px] font-bold text-brand-dark">
          CANCELLED RECEIPT
          {payment.cancelReason ? ` — ${payment.cancelReason}` : ''}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-line pb-4 text-base">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wider text-muted">Member</p>
          <p className="mt-1 text-lg font-bold text-ink">{payment.memberName}</p>
          <p className="text-[15px] text-muted">{payment.memberPhone}</p>
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wider text-muted">
            Payment details
          </p>
          <p className="mt-1 text-[15px]">
            <span className="text-muted">Date:</span>{' '}
            <span className="font-semibold">{formatDisplayDate(payment.date)}</span>
          </p>
          <p className="text-[15px]">
            <span className="text-muted">Method:</span>{' '}
            <span className="font-semibold">{payment.method}</span>
          </p>
          <p className="text-[15px]">
            <span className="text-muted">Received by:</span>{' '}
            <span className="font-semibold">{payment.receivedBy}</span>
          </p>
        </div>
      </div>

      <div className="space-y-2 text-base">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-bold text-ink">
              {payment.planName ? `${payment.planName} membership` : 'Gym payment'}
            </p>
            {membership ? (
              <p className="text-[14px] text-muted">
                Valid from {formatDisplayDate(membership.startDate)} to{' '}
                {formatDisplayDate(membership.endDate)}
              </p>
            ) : null}
            {payment.note ? (
              <p className="text-[14px] text-muted mt-1">Note: {payment.note}</p>
            ) : null}
          </div>
          <p
            className={`font-display text-3xl font-extrabold shrink-0 ${
              payment.cancelled ? 'line-through text-muted' : 'text-ink'
            }`}
          >
            {formatINR(payment.amount)}
          </p>
        </div>
      </div>

      <div className="border-t-2 border-ink pt-3 flex items-center justify-between text-[13px] text-muted">
        <span>Thank you for training with {gymName}.</span>
        <span>Authorized desk receipt</span>
      </div>
    </div>
  )
}

export function PrintableReceipt({
  payment,
  membership,
  mountPortal = true,
}: PrintableReceiptProps) {
  const settingsQuery = useSettings()
  const gymName = settingsQuery.data?.gymName ?? 'Diamond Pro Gym'
  const gymPhone = settingsQuery.data?.phone ?? '+91 98201 11000'
  const gymAddress =
    settingsQuery.data?.address ??
    '2nd Floor, Zenith Arcade, Linking Road, Bandra West, Mumbai 400050'

  useEffect(() => {
    if (!mountPortal) return
    document.body.classList.add('printing-receipt')
    return () => {
      document.body.classList.remove('printing-receipt')
    }
  }, [mountPortal])

  return (
    <>
      <ReceiptSheet
        payment={payment}
        membership={membership}
        gymName={gymName}
        gymPhone={gymPhone}
        gymAddress={gymAddress}
      />

      {mountPortal
        ? createPortal(
            <div
              id="printable-receipt-portal"
              className="hidden p-8 bg-white text-ink max-w-2xl mx-auto"
            >
              <ReceiptSheet
                payment={payment}
                membership={membership}
                gymName={gymName}
                gymPhone={gymPhone}
                gymAddress={gymAddress}
              />
            </div>,
            document.body
          )
        : null}
    </>
  )
}
