import { ArrowRight, CalendarPlus, CheckCircle2, Clock, RefreshCw, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFlows } from '../context/useFlows'
import { useTodaySummary } from '../data/hooks'
import type { MemberSummary } from '../data/types'
import { formatDateTimeIST, formatExpiredDeletionCountdown, formatTodayHeaderIST } from '../lib/dates'
import { formatDaysLeftText, formatINR } from '../lib/format'
import {
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Skeleton,
  SkeletonCardList,
  StatusPill,
} from '../components/ui'

export function TodayPage() {
  const { data, isLoading, isError, error, refetch } = useTodaySummary()
  const { openRenew, openAddDays } = useFlows()

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
            Today
          </h1>
          <p className="mt-1 text-base text-muted">{formatTodayHeaderIST()} (IST)</p>
        </div>
      </div>

      {isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Could not load today summary.'}
          onRetry={() => void refetch()}
        />
      ) : null}

      {/* 4 Number Cards */}
      <section aria-label="Today numbers" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} padding="md">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-3 h-9 w-20" />
            </Card>
          ))
        ) : (
          <>
            <StatCard label="Active members" value={String(data?.activeMembersCount ?? 0)} />
            <StatCard
              label="Expiring this week"
              value={String(data?.expiringThisWeekCount ?? 0)}
              highlight={Boolean(data && data.expiringThisWeekCount > 0)}
            />
            <StatCard label="Joined this month" value={String(data?.joinedThisMonthCount ?? 0)} />
            <StatCard
              label="Collected today (₹)"
              value={formatINR(data?.collectedTodayAmount ?? 0)}
            />
          </>
        )}
      </section>

      {/* Two side-by-side lists: Expiring soon + Just expired */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <MemberActionList
          title="Expiring soon"
          subtitle="Ends within 7 days, soonest first"
          seeAllTo="/members?filter=expiring"
          members={data?.expiringSoon.slice(0, 8) ?? []}
          totalCount={data?.expiringSoon.length ?? 0}
          loading={isLoading}
          emptyTitle="Nobody expiring this week"
          emptyDescription="All active members have more than 7 days left."
          onRenew={openRenew}
          onAddDays={(m) => openAddDays([m])}
        />

        <MemberActionList
          title="Just expired"
          subtitle="Ended in the last 7 days"
          seeAllTo="/members?filter=expired"
          members={data?.justExpired.slice(0, 8) ?? []}
          totalCount={data?.justExpired.length ?? 0}
          loading={isLoading}
          emptyTitle="No recent expiries"
          emptyDescription="No plans expired in the last 7 days."
          onRenew={openRenew}
          onAddDays={(m) => openAddDays([m])}
        />
      </section>

      {/* Latest payments (last 5) */}
      <section aria-labelledby="latest-payments-heading">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2
            id="latest-payments-heading"
            className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink"
          >
            Latest payments
          </h2>
          <Link
            to="/payments"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-bold text-ink hover:text-brand underline underline-offset-4"
          >
            <span>See all</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <SkeletonCardList rows={3} />
        ) : (data?.latestPayments.length ?? 0) === 0 ? (
          <EmptyState
            title="No payments yet"
            description="Recorded payments will appear here."
          />
        ) : (
          <Card padding="none">
            <ul className="divide-y divide-line">
              {data?.latestPayments.map((payment) => (
                <li
                  key={payment.id}
                  className="px-4 py-3.5 min-h-[56px] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {payment.memberId ? (
                        <Link
                          to={`/members/${payment.memberId}`}
                          className="text-base font-bold text-ink hover:text-brand underline-offset-4 hover:underline"
                        >
                          {payment.memberName}
                        </Link>
                      ) : (
                        <span className="text-base font-bold text-ink">{payment.memberName}</span>
                      )}
                      <span className="border border-ink bg-bg px-2 py-0.5 text-[13px] font-bold text-ink">
                        {payment.method}
                      </span>
                      {payment.cancelled ? (
                        <span className="border border-brand bg-brand-light/70 px-2 py-0.5 text-[13px] font-bold text-brand-dark">
                          Cancelled
                        </span>
                      ) : null}
                    </div>
                    <p className="text-[14px] text-muted mt-0.5">
                      {formatDateTimeIST(payment.createdAt)} · Received by {payment.receivedBy}
                    </p>
                  </div>
                  <p
                    className={`font-display text-2xl font-extrabold shrink-0 ${
                      payment.cancelled ? 'line-through text-muted' : 'text-ink'
                    }`}
                  >
                    {formatINR(payment.amount)}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>
    </div>
  )
}

function StatCard({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <Card padding="md" className={highlight ? 'border-l-4 border-l-gold' : undefined}>
      <p className="text-[13px] sm:text-[14px] font-bold uppercase tracking-wider text-muted leading-snug">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-ink leading-none break-words">
        {value}
      </p>
    </Card>
  )
}

function MemberActionList({
  title,
  subtitle,
  seeAllTo,
  members,
  totalCount,
  loading,
  emptyTitle,
  emptyDescription,
  onRenew,
  onAddDays,
}: {
  title: string
  subtitle: string
  seeAllTo: string
  members: MemberSummary[]
  totalCount: number
  loading: boolean
  emptyTitle: string
  emptyDescription: string
  onRenew: (member: MemberSummary) => void
  onAddDays: (member: MemberSummary) => void
}) {
  return (
    <div>
      <div className="flex items-end justify-between gap-3 mb-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink leading-none">
            {title}
          </h2>
          <p className="mt-1 text-[14px] text-muted">
            {subtitle}
            {totalCount > 0 ? ` (${totalCount})` : ''}
          </p>
        </div>
        <Link
          to={seeAllTo}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-bold text-ink hover:text-brand underline underline-offset-4 shrink-0"
        >
          <span>See all</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <SkeletonCardList rows={4} />
      ) : members.length === 0 ? (
        <EmptyState
          icon={title === 'Expiring soon' ? <Clock size={22} /> : <CheckCircle2 size={22} />}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <Card padding="none">
          <ul className="divide-y divide-line">
            {members.map((member) => (
              <li key={member.id} className="p-4 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/members/${member.id}`}
                      className="text-base font-bold text-ink hover:text-brand hover:underline underline-offset-4 block break-words"
                    >
                      {member.name}
                    </Link>
                    <p className="text-[14px] text-muted mt-0.5">
                      {member.phone} · {member.planName}
                    </p>
                    {member.status === 'expired' && member.daysLeft !== null ? (
                      <p className="text-[13px] font-semibold text-brand-dark mt-0.5">
                        {formatExpiredDeletionCountdown(member.daysLeft)}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0">
                    <StatusPill
                      status={member.status}
                      daysLeft={member.daysLeft}
                      label={formatDaysLeftText(member.daysLeft, member.status)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<RefreshCw size={15} />}
                    onClick={() => onRenew(member)}
                  >
                    Renew
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<CalendarPlus size={15} />}
                    onClick={() => onAddDays(member)}
                  >
                    Add days
                  </Button>
                  <Link
                    to={`/members/${member.id}`}
                    className="col-span-2 sm:col-span-1 inline-flex min-h-[44px] items-center justify-center sm:justify-start gap-1.5 px-3 text-[15px] font-semibold text-muted hover:text-ink border border-line sm:border-transparent"
                  >
                    <Users size={15} aria-hidden="true" />
                    <span>Open profile</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
