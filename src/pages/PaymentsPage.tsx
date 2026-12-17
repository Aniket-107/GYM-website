import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ban, Download, IndianRupee, Printer } from 'lucide-react'
import { ReceiptDialog } from '../components/receipt/ReceiptDialog'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAuth } from '../context/useAuth'
import { useCancelPayment, usePayments } from '../data/hooks'
import type { Payment, PaymentMethod } from '../data/types'
import { cn } from '../lib/cn'
import { formatDisplayDate, getMonthRangeIST, getTodayIST } from '../lib/dates'
import { downloadCSV, formatINR } from '../lib/format'
import {
  Button,
  Card,
  Chip,
  Dialog,
  EmptyState,
  ErrorBanner,
  Input,
  Select,
  Skeleton,
  SkeletonCardList,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  useToast,
} from '../components/ui'

type RangePreset = 'this_month' | 'last_month' | 'custom'

export function PaymentsPage() {
  const { activeRole, deskUser } = useAuth()
  const { showToast } = useToast()
  const cancelMutation = useCancelPayment()

  const thisMonth = useMemo(() => getMonthRangeIST(0), [])
  const lastMonth = useMemo(() => getMonthRangeIST(-1), [])

  const [preset, setPreset] = useState<RangePreset>('this_month')
  const [customStart, setCustomStart] = useState(thisMonth.start)
  const [customEnd, setCustomEnd] = useState(getTodayIST())
  const [method, setMethod] = useState<PaymentMethod | 'all'>('all')

  const [cancelTarget, setCancelTarget] = useState<Payment | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [receiptPayment, setReceiptPayment] = useState<Payment | null>(null)

  const range = useMemo(() => {
    if (preset === 'this_month') {
      return { startDate: thisMonth.start, endDate: thisMonth.end, caption: 'this month' }
    }
    if (preset === 'last_month') {
      return { startDate: lastMonth.start, endDate: lastMonth.end, caption: lastMonth.label }
    }
    return {
      startDate: customStart,
      endDate: customEnd,
      caption: `${formatDisplayDate(customStart)} – ${formatDisplayDate(customEnd)}`,
    }
  }, [preset, thisMonth, lastMonth, customStart, customEnd])

  const paymentsQuery = usePayments({
    startDate: range.startDate,
    endDate: range.endDate,
    method,
  })

  const payments = paymentsQuery.data?.items ?? []
  const totalAmount = paymentsQuery.data?.totalAmount ?? 0
  const chartData = paymentsQuery.data?.monthlyChart ?? []

  const handleDownloadCSV = () => {
    const rows = payments.map((p) => [
      formatDisplayDate(p.date),
      p.memberName,
      p.memberPhone,
      p.amount,
      p.method,
      p.receivedBy,
      p.cancelled ? `Cancelled (${p.cancelReason ?? ''})` : 'Completed',
    ])
    downloadCSV(
      'diamond-pro-gym-payments.csv',
      ['Date', 'Member', 'Phone', 'Amount (INR)', 'Method', 'Received by', 'Status'],
      rows
    )
    showToast({ title: 'Payments CSV downloaded', tone: 'success' })
  }

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cancelTarget) return
    if (!cancelReason.trim()) {
      setCancelError('Write a reason for cancelling this payment.')
      return
    }
    setCancelError(null)
    try {
      await cancelMutation.mutateAsync({
        paymentId: cancelTarget.id,
        reason: cancelReason,
        ownerName: deskUser?.name ?? 'Owner',
      })
      showToast({
        title: `Cancelled payment of ${formatINR(cancelTarget.amount)}`,
        description: cancelTarget.memberName,
        tone: 'default',
      })
      setCancelTarget(null)
      setCancelReason('')
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Could not cancel payment.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header + Total */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
            Payments
          </h1>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-ink">
            {formatINR(totalAmount)}{' '}
            <span className="font-sans text-base font-medium text-muted">
              {range.caption}
            </span>
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Download size={18} />}
          onClick={handleDownloadCSV}
          disabled={payments.length === 0}
          className="w-full sm:w-auto"
        >
          Download CSV
        </Button>
      </div>

      {/* Filters + Small 6-month Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-stretch">
        <Card padding="md" className="flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <p className="text-[14px] font-bold uppercase tracking-wider text-muted">
              Date range &amp; method
            </p>
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2">
              <Chip
                active={preset === 'this_month'}
                onClick={() => setPreset('this_month')}
              >
                This month
              </Chip>
              <Chip
                active={preset === 'last_month'}
                onClick={() => setPreset('last_month')}
              >
                Last month
              </Chip>
              <Chip active={preset === 'custom'} onClick={() => setPreset('custom')}>
                Custom
              </Chip>
            </div>

            {preset === 'custom' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Input
                  label="From date"
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                />
                <Input
                  label="To date"
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                />
              </div>
            ) : null}
          </div>

          <div className="sm:w-64">
            <Select
              label="Payment method"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod | 'all')}
              options={[
                { value: 'all', label: 'All methods' },
                { value: 'Cash', label: 'Cash' },
                { value: 'UPI', label: 'UPI' },
                { value: 'Card', label: 'Card' },
                { value: 'Bank transfer', label: 'Bank transfer' },
              ]}
            />
          </div>
        </Card>

        {/* Small 6-month Bar Chart */}
        <Card padding="md" className="min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-[14px] font-bold uppercase tracking-wider text-muted">
              Last 6 months
            </p>
            <span className="text-[13px] font-semibold text-muted">
              <span className="inline-block w-2.5 h-2.5 bg-brand mr-1 align-middle" />
              This month
            </span>
          </div>

          {paymentsQuery.isLoading ? (
            <Skeleton className="h-44 w-full" />
          ) : (
            <div className="h-48 sm:h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#111111', fontSize: 13, fontWeight: 700 }}
                    axisLine={{ stroke: '#111111' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
                    tick={{ fill: '#666666', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={46}
                  />
                  <Tooltip
                    formatter={(value: number) => [formatINR(value), 'Collected']}
                    contentStyle={{
                      border: '2px solid #111111',
                      borderRadius: 0,
                      backgroundColor: '#ffffff',
                      fontWeight: 700,
                    }}
                  />
                  <Bar dataKey="total" radius={[0, 0, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.ym}
                        fill={entry.isCurrent ? '#e60000' : '#111111'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Error / Loading / Empty / List */}
      {paymentsQuery.isError ? (
        <ErrorBanner
          message={
            paymentsQuery.error instanceof Error
              ? paymentsQuery.error.message
              : 'Could not load payments.'
          }
          onRetry={() => void paymentsQuery.refetch()}
        />
      ) : paymentsQuery.isLoading ? (
        <SkeletonCardList rows={5} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<IndianRupee size={22} />}
          title="No payments in this period"
          description="Try switching the date range or clearing the method filter."
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block">
            <Table>
              <TableHead>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell>Member</TableHeaderCell>
                <TableHeaderCell>Amount</TableHeaderCell>
                <TableHeaderCell>Method</TableHeaderCell>
                <TableHeaderCell>Received by</TableHeaderCell>
                <TableHeaderCell align="right">Actions</TableHeaderCell>
              </TableHead>
              <TableBody>
                {payments.map((pay) => (
                  <TableRow key={pay.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDisplayDate(pay.date)}
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {pay.memberId ? (
                            <Link
                              to={`/members/${pay.memberId}`}
                              className="font-bold text-ink hover:text-brand hover:underline underline-offset-4"
                            >
                              {pay.memberName}
                            </Link>
                          ) : (
                            <span className="font-bold text-ink">{pay.memberName}</span>
                          )}
                          {!pay.memberId ? (
                            <span className="border border-line bg-sand px-2 py-0.5 text-[12px] font-bold uppercase text-muted">
                              Deleted member
                            </span>
                          ) : pay.memberRemoved ? (
                            <span className="border border-ink bg-sand px-2 py-0.5 text-[12px] font-bold uppercase text-ink">
                              Removed member
                            </span>
                          ) : null}
                        </div>
                        {pay.cancelled ? (
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <span className="border border-brand bg-brand-light/70 px-2 py-0.5 text-[12px] font-bold uppercase text-brand-dark">
                              Cancelled
                            </span>
                            {pay.cancelReason ? (
                              <span className="text-[13px] text-muted">{pay.cancelReason}</span>
                            ) : null}
                          </div>
                        ) : pay.note ? (
                          <p className="text-[14px] text-muted">{pay.note}</p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span
                        className={cn(
                          'font-display text-xl font-extrabold',
                          pay.cancelled ? 'line-through text-muted' : 'text-ink'
                        )}
                      >
                        {formatINR(pay.amount)}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-semibold">
                      {pay.method}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{pay.receivedBy}</TableCell>
                    <TableCell align="right" className="whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<Printer size={15} />}
                          onClick={() => setReceiptPayment(pay)}
                        >
                          Receipt
                        </Button>
                        {activeRole === 'owner' && !pay.cancelled ? (
                          <Button
                            variant="outline"
                            size="sm"
                            icon={<Ban size={15} />}
                            onClick={() => {
                              setCancelTarget(pay)
                              setCancelReason('')
                              setCancelError(null)
                            }}
                          >
                            Cancel
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
            {payments.map((pay) => (
              <Card key={pay.id} padding="md">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {pay.memberId ? (
                        <Link
                          to={`/members/${pay.memberId}`}
                          className="text-base font-bold text-ink hover:underline"
                        >
                          {pay.memberName}
                        </Link>
                      ) : (
                        <span className="text-base font-bold text-ink">{pay.memberName}</span>
                      )}
                      {!pay.memberId ? (
                        <span className="border border-line bg-sand px-2 py-0.5 text-[12px] font-bold uppercase text-muted">
                          Deleted
                        </span>
                      ) : pay.memberRemoved ? (
                        <span className="border border-ink bg-sand px-2 py-0.5 text-[12px] font-bold uppercase text-ink">
                          Removed
                        </span>
                      ) : null}
                    </div>
                    <p className="text-[14px] text-muted mt-0.5">
                      {formatDisplayDate(pay.date)} · {pay.method} · {pay.receivedBy}
                    </p>
                  </div>
                  <p
                    className={cn(
                      'font-display text-2xl font-extrabold shrink-0',
                      pay.cancelled ? 'line-through text-muted' : 'text-ink'
                    )}
                  >
                    {formatINR(pay.amount)}
                  </p>
                </div>

                {pay.cancelled ? (
                  <div className="mt-2.5 border-t border-line pt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="border border-brand bg-brand-light/70 px-2 py-0.5 text-[12px] font-bold uppercase text-brand-dark shrink-0">
                        Cancelled
                      </span>
                      <span className="text-[14px] text-muted break-words">{pay.cancelReason}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Printer size={15} />}
                      onClick={() => setReceiptPayment(pay)}
                      className="w-full sm:w-auto shrink-0"
                    >
                      Receipt
                    </Button>
                  </div>
                ) : (
                  <div
                    className={cn(
                      'mt-3 pt-2.5 border-t border-line grid gap-2 sm:flex sm:flex-wrap sm:justify-end',
                      activeRole === 'owner' ? 'grid-cols-2' : 'grid-cols-1'
                    )}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Printer size={15} />}
                      onClick={() => setReceiptPayment(pay)}
                    >
                      Receipt
                    </Button>
                    {activeRole === 'owner' ? (
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<Ban size={15} />}
                        onClick={() => {
                          setCancelTarget(pay)
                          setCancelReason('')
                          setCancelError(null)
                        }}
                      >
                        Cancel payment
                      </Button>
                    ) : null}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Owner-only Cancel Payment Dialog */}
      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel payment"
        subtitle={
          cancelTarget
            ? `${cancelTarget.memberName} · ${formatINR(cancelTarget.amount)} (${cancelTarget.method})`
            : undefined
        }
        disableClose={cancelMutation.isPending}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={(e) => void handleConfirmCancel(e)} className="space-y-4">
          <p className="text-base text-ink">
            Cancelling keeps the entry visible as struck through so your records stay accurate.
          </p>

          <Input
            label="Reason for cancellation (required)"
            placeholder="e.g. Duplicate entry or reversed UPI"
            value={cancelReason}
            onChange={(e) => {
              setCancelReason(e.target.value)
              if (cancelError) setCancelError(null)
            }}
            error={cancelError ?? undefined}
          />

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setCancelTarget(null)}
              disabled={cancelMutation.isPending}
            >
              Keep payment
            </Button>
            <Button type="submit" variant="danger" loading={cancelMutation.isPending}>
              Confirm cancel
            </Button>
          </div>
        </form>
      </Dialog>

      <ReceiptDialog
        payment={receiptPayment}
        open={Boolean(receiptPayment)}
        onClose={() => setReceiptPayment(null)}
      />
    </div>
  )
}
