import { useState } from 'react'
import { AlertCircle, CheckCircle2, FileText, Loader2, Receipt, RefreshCw, X } from 'lucide-react'
import type { MemberProfile, PaymentRecord } from '../../data/memberData'
import { cn } from '../../lib/cn'

interface PaymentHistorySectionProps {
  records: PaymentRecord[]
  member: MemberProfile
  loading?: boolean
  error?: string | null
  onRetry?: () => void
}

export function PaymentHistorySection({
  records,
  member,
  loading = false,
  error = null,
  onRetry,
}: PaymentHistorySectionProps) {
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null)

  const totalSpent = records
    .filter((r) => r.status === 'Paid')
    .reduce((sum, r) => sum + Number(r.amount.replace(/[^0-9.]/g, '')), 0)

  return (
    <div className="space-y-6">
      {/* Summary Banner */}
      <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
              Billing & Invoices
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#111111]">
              Payment History
            </h2>
            <p className="mt-1 text-sm text-[#666666]">
              Review completed membership charges and receipts recorded for your account.
            </p>
          </div>

          <div className="flex w-full sm:w-auto items-center justify-between gap-4 border-2 border-[#111111] bg-[#f4f4f4] px-4 py-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                Total Paid
              </p>
              <p className="font-display text-2xl font-bold text-[#111111]">
                ₹{totalSpent.toLocaleString('en-IN')}
              </p>
            </div>
            <span className="grid h-10 w-10 place-items-center border border-[#111111] bg-[#ffb703] text-[#111111]">
              <Receipt size={18} />
            </span>
          </div>
        </div>
      </section>

      {/* Records Table / Loading / Error / Empty State */}
      <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Loader2 size={28} className="animate-spin text-[#e60000]" />
            <p className="mt-3 text-sm font-semibold text-[#666666]">
              Loading your payment history...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#111111] bg-[#e60000]/10 p-8 text-center">
            <AlertCircle size={28} className="text-[#e60000]" />
            <p className="mt-2 text-sm font-bold text-[#111111]">{error}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-2 border-2 border-[#111111] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-white cursor-pointer"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            )}
          </div>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#cccccc] bg-[#f4f4f4] p-10 text-center">
            <span className="grid h-12 w-12 place-items-center border-2 border-[#111111] bg-white text-[#111111]">
              <Receipt size={22} />
            </span>
            <h3 className="mt-4 font-display text-2xl font-bold uppercase text-[#111111]">
              No Payments Recorded Yet
            </h3>
            <p className="mt-1 max-w-md text-sm text-[#666666]">
              Once payments are logged for your Diamond Pro Gym membership, your receipts and
              amounts will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <ul className="space-y-3 sm:hidden">
              {records.map((record) => (
                <li
                  key={record.id}
                  className="border-2 border-[#111111] bg-[#f4f4f4] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#111111]">{record.invoiceNumber}</p>
                      <p className="text-[11px] text-[#666666]">{record.date}</p>
                    </div>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 border border-[#111111] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                        record.status === 'Paid'
                          ? 'bg-[#ffb703] text-[#111111]'
                          : record.status === 'Pending'
                            ? 'bg-[#e60000] text-white'
                            : record.status === 'Cancelled'
                              ? 'bg-[#f4f4f4] text-[#666666] line-through'
                              : 'bg-[#e8e8e8] text-[#111111]',
                      )}
                    >
                      {record.status === 'Cancelled' ? (
                        <X size={11} />
                      ) : (
                        <CheckCircle2 size={11} />
                      )}
                      {record.status}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#111111]">{record.description}</p>

                  <div className="flex items-center justify-between border-t border-[#cccccc] pt-2.5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                        {record.method}
                      </p>
                      <p className="font-display text-xl font-bold text-[#111111]">
                        {record.amount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedReceipt(record)}
                      className="inline-flex items-center gap-1.5 border border-[#111111] bg-white px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                    >
                      <FileText size={13} />
                      View Receipt
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-[#111111] bg-[#f4f4f4] text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Payment Method</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#cccccc] text-sm">
                  {records.map((record) => (
                    <tr key={record.id} className="hover:bg-[#f4f4f4]/70 transition-colors">
                      <td className="px-4 py-3.5 font-bold text-[#111111]">{record.invoiceNumber}</td>
                      <td className="px-4 py-3.5 text-[#666666]">{record.date}</td>
                      <td className="px-4 py-3.5 font-semibold text-[#111111]">
                        {record.description}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#666666]">
                        {record.method}
                      </td>
                      <td className="px-4 py-3.5 font-display text-lg font-bold text-[#111111]">
                        {record.amount}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 border border-[#111111] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                            record.status === 'Paid'
                              ? 'bg-[#ffb703] text-[#111111]'
                              : record.status === 'Pending'
                                ? 'bg-[#e60000] text-white'
                                : record.status === 'Cancelled'
                                  ? 'bg-[#f4f4f4] text-[#666666] line-through'
                                  : 'bg-[#e8e8e8] text-[#111111]',
                          )}
                        >
                          {record.status === 'Cancelled' ? (
                            <X size={11} />
                          ) : (
                            <CheckCircle2 size={11} />
                          )}
                          {record.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(record)}
                          className="inline-flex items-center gap-1.5 border border-[#111111] bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                        >
                          <FileText size={13} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Receipt Preview Modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-modal-title"
        >
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#e60000] sm:shadow-[8px_8px_0px_0px_#e60000]">
            <div className="flex items-start justify-between border-b-2 border-[#111111] pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e60000]">
                  Diamond Pro Gym · Receipt
                </p>
                <h3
                  id="receipt-modal-title"
                  className="mt-1 font-display text-2xl font-bold uppercase text-[#111111]"
                >
                  {selectedReceipt.invoiceNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                aria-label="Close receipt modal"
                className="grid h-10 w-10 sm:h-8 sm:w-8 shrink-0 place-items-center border border-[#111111] hover:bg-[#111111] hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#666666]">Member</dt>
                <dd className="font-bold text-[#111111]">{member.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#666666]">Member ID</dt>
                <dd className="font-bold text-[#111111]">{member.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#666666]">Payment Date</dt>
                <dd className="font-bold text-[#111111]">{selectedReceipt.date}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#666666]">Item</dt>
                <dd className="text-right font-semibold text-[#111111]">
                  {selectedReceipt.description}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#666666]">Method</dt>
                <dd className="font-semibold text-[#111111]">{selectedReceipt.method}</dd>
              </div>
              <div className="flex justify-between border-t-2 border-[#111111] pt-3">
                <dt className="font-bold uppercase text-[#111111]">Total Paid</dt>
                <dd className="font-display text-2xl font-bold text-[#e60000]">
                  {selectedReceipt.amount}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setSelectedReceipt(null)}
              className="mt-6 min-h-[44px] w-full border-2 border-[#111111] bg-[#111111] py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#e60000] hover:border-[#e60000] transition-colors cursor-pointer"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
