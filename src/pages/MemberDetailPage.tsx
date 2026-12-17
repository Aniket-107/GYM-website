import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarPlus,
  ChevronDown,
  Edit3,
  IndianRupee,
  PauseCircle,
  Phone,
  PlayCircle,
  Printer,
  RefreshCw,
  RotateCcw,
  StickyNote,
  UserX,
} from 'lucide-react'
import { useFlows } from '../context/useFlows'
import {
  useAddMemberNote,
  useMember,
  useRestoreMember,
  useSetMemberPaused,
  useUpdateMember,
} from '../data/hooks'
import type { Payment } from '../data/types'
import { ReceiptDialog } from '../components/receipt/ReceiptDialog'
import { useAuth } from '../context/useAuth'
import { cn } from '../lib/cn'
import {
  diffCalendarDays,
  formatDateTimeIST,
  formatDisplayDate,
  formatExpiredDeletionCountdown,
  formatRemovalCountdown,
} from '../lib/dates'
import {
  extractPhoneDigits,
  formatDaysLeftText,
  formatINR,
  getPhoneHref,
} from '../lib/format'
import {
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Input,
  SidePanel,
  Skeleton,
  SkeletonCardList,
  StatusPill,
  Textarea,
  useToast,
} from '../components/ui'

type DetailTab = 'plan' | 'payments' | 'notes'

export function MemberDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { deskUser } = useAuth()
  const { showToast } = useToast()
  const { openRenew, openAddDays, openRecordPayment, openRemoveMember } = useFlows()

  const memberQuery = useMember(id)
  const setPausedMutation = useSetMemberPaused()
  const addNoteMutation = useAddMemberNote()
  const updateMemberMutation = useUpdateMember()
  const restoreMutation = useRestoreMember()

  const [tab, setTab] = useState<DetailTab>('plan')
  const [moreOpen, setMoreOpen] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [noteError, setNoteError] = useState<string | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [receiptPayment, setReceiptPayment] = useState<Payment | null>(null)

  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editEmergencyName, setEditEmergencyName] = useState('')
  const [editEmergencyPhone, setEditEmergencyPhone] = useState('')
  const [editError, setEditError] = useState<string | null>(null)

  const moreRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onOutside = (e: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    document.addEventListener('pointerdown', onOutside)
    return () => document.removeEventListener('pointerdown', onOutside)
  }, [])

  const detail = memberQuery.data
  const member = detail?.member

  const openEditDetails = () => {
    if (!member) return
    setEditName(member.name)
    setEditPhone(member.phone)
    setEditEmail(member.email)
    setEditEmergencyName(member.emergencyContactName ?? '')
    setEditEmergencyPhone(member.emergencyContactPhone ?? '')
    setEditError(null)
    setEditOpen(true)
  }

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!member) return
    if (editName.trim().length < 2) {
      setEditError('Enter the member name.')
      return
    }
    if (extractPhoneDigits(editPhone).length !== 10) {
      setEditError('Enter a valid 10-digit phone number.')
      return
    }
    if (!editEmail.includes('@')) {
      setEditError('Enter a valid email address.')
      return
    }
    if (editEmergencyPhone.trim() && extractPhoneDigits(editEmergencyPhone).length !== 10) {
      setEditError('Enter a valid 10-digit emergency phone number, or leave it blank.')
      return
    }
    setEditError(null)

    try {
      await updateMemberMutation.mutateAsync({
        memberId: member.id,
        updates: {
          name: editName,
          phone: editPhone,
          email: editEmail,
          emergencyContactName: editEmergencyName,
          emergencyContactPhone: editEmergencyPhone,
        },
      })
      showToast({ title: 'Member details updated', tone: 'success' })
      setEditOpen(false)
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Could not save details.')
    }
  }

  const handleTogglePause = async () => {
    if (!member) return
    setMoreOpen(false)
    const nextPaused = !member.isPaused
    try {
      await setPausedMutation.mutateAsync({ memberId: member.id, paused: nextPaused })
      showToast({
        title: nextPaused ? `${member.name} paused` : `${member.name} resumed`,
        tone: 'default',
        onUndo: async () => {
          await setPausedMutation.mutateAsync({ memberId: member.id, paused: !nextPaused })
          showToast({
            title: nextPaused ? `${member.name} resumed` : `${member.name} paused`,
            tone: 'default',
          })
        },
      })
    } catch (err) {
      showToast({
        title: 'Could not update status',
        description: err instanceof Error ? err.message : 'Try again.',
        tone: 'error',
      })
    }
  }

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!member) return
    if (!noteText.trim()) {
      setNoteError('Write a note before saving.')
      return
    }
    setNoteError(null)
    try {
      await addNoteMutation.mutateAsync({
        memberId: member.id,
        text: noteText,
        author: deskUser?.name ?? 'Staff',
      })
      setNoteText('')
      showToast({ title: 'Note saved', tone: 'success' })
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not save note.')
    }
  }

  const progressStats = useMemo(() => {
    const ms = member?.currentMembership
    if (!ms) return null
    const totalDays = Math.max(1, diffCalendarDays(ms.endDate, ms.startDate))
    const remaining = Math.max(0, member.daysLeft ?? 0)
    const elapsed = Math.max(0, totalDays - remaining)
    const percentElapsed = Math.min(100, Math.max(0, Math.round((elapsed / totalDays) * 100)))
    return { totalDays, remaining, percentElapsed }
  }, [member])

  const combinedHistory = useMemo(() => {
    if (!detail) return []
    const planItems = detail.memberships.map((ms) => ({
      id: ms.id,
      kind: 'plan' as const,
      sortKey: ms.createdAt,
      title: `${ms.planName} plan`,
      subtitle: `${formatDisplayDate(ms.startDate)} → ${formatDisplayDate(ms.endDate)}`,
      meta: `Added by ${ms.createdBy}`,
      badge: ms.pricePaid === 0 ? 'Free' : formatINR(ms.pricePaid),
    }))
    const adjItems = detail.adjustments.map((adj) => ({
      id: adj.id,
      kind: 'adjustment' as const,
      sortKey: adj.createdAt,
      title: `${adj.days > 0 ? `+${adj.days}` : adj.days} days (${adj.reason})`,
      subtitle: `${formatDisplayDate(adj.previousEndDate)} → ${formatDisplayDate(adj.newEndDate)}`,
      meta: `By ${adj.createdBy} · ${formatDateTimeIST(adj.createdAt)}`,
      badge: adj.days > 0 ? `+${adj.days}d` : `${adj.days}d`,
    }))
    return [...adjItems, ...planItems].sort((a, b) => b.sortKey.localeCompare(a.sortKey))
  }, [detail])

  if (memberQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-6 w-40" />
        <Card padding="lg">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="mt-3 h-5 w-48" />
        </Card>
        <SkeletonCardList rows={3} />
      </div>
    )
  }

  if (memberQuery.isError || !detail || !member) {
    return (
      <div className="space-y-4">
        <Link
          to="/members"
          className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-ink hover:text-brand"
        >
          <ArrowLeft size={18} />
          <span>Back to members</span>
        </Link>
        <ErrorBanner
          message={
            memberQuery.error instanceof Error
              ? memberQuery.error.message
              : 'Could not load this member.'
          }
          onRetry={() => void memberQuery.refetch()}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/members"
          className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-ink hover:text-brand"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back to members</span>
        </Link>
      </div>

      {/* Member Header */}
      <Card padding="lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-ink break-words leading-none">
                {member.name}
              </h1>
              <StatusPill status={member.status} daysLeft={member.daysLeft} />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-base">
              <a
                href={getPhoneHref(member.phone)}
                className="inline-flex min-h-[44px] items-center gap-2 font-bold text-ink hover:text-brand underline underline-offset-4"
              >
                <Phone size={18} aria-hidden="true" />
                <span>{member.phone}</span>
              </a>
              <span className="text-muted">Joined {formatDisplayDate(member.joinedAt)}</span>
            </div>
          </div>

          {member.isRemoved ? (
            <Button
              variant="primary"
              icon={<RotateCcw size={18} />}
              loading={restoreMutation.isPending}
              onClick={() => {
                void restoreMutation.mutateAsync(member.id).then(() => {
                  showToast({ title: `${member.name} restored`, tone: 'success' })
                })
              }}
            >
              Restore member
            </Button>
          ) : (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                size="lg"
                icon={<RefreshCw size={18} />}
                onClick={() => openRenew(member)}
                className="col-span-2 sm:col-span-1"
              >
                Renew
              </Button>
              <Button
                variant="secondary"
                icon={<CalendarPlus size={18} />}
                onClick={() => openAddDays([member])}
                className="px-3 sm:px-4 text-[15px] sm:text-base"
              >
                Add days
              </Button>
              <Button
                variant="secondary"
                icon={<IndianRupee size={18} />}
                onClick={() => openRecordPayment(member)}
                className="px-3 sm:px-4 text-[15px] sm:text-base"
              >
                Record payment
              </Button>

              <div ref={moreRef} className="relative col-span-2 sm:col-span-1">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setMoreOpen((prev) => !prev)}
                  aria-expanded={moreOpen}
                  aria-haspopup="menu"
                >
                  <span>More</span>
                  <ChevronDown size={16} className="inline ml-1" aria-hidden="true" />
                </Button>

                {moreOpen ? (
                  <div
                    role="menu"
                    className="absolute left-0 right-0 sm:left-auto sm:right-0 top-full mt-1.5 sm:w-56 bg-white border-2 border-ink shadow-card z-40 py-1"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleTogglePause()}
                      className="w-full min-h-[44px] px-4 py-2 text-left text-base font-semibold text-ink hover:bg-sand flex items-center gap-2.5 cursor-pointer"
                    >
                      {member.isPaused ? (
                        <>
                          <PlayCircle size={18} aria-hidden="true" />
                          <span>Resume membership</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle size={18} aria-hidden="true" />
                          <span>Pause membership</span>
                        </>
                      )}
                    </button>
                    <div className="my-1 border-t border-line" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreOpen(false)
                        openRemoveMember(member, () => navigate('/members'))
                      }}
                      className="w-full min-h-[44px] px-4 py-2 text-left text-base font-semibold text-brand-dark hover:bg-brand-light/40 flex items-center gap-2.5 cursor-pointer"
                    >
                      <UserX size={18} aria-hidden="true" />
                      <span>Remove member</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>

        {member.isRemoved ? (
          <div className="mt-4 border-2 border-ink bg-sand p-3.5 text-[15px] space-y-1">
            <p>
              <strong>Removed member:</strong> Their login is disabled
              {member.removedAt ? ` (removed on ${formatDateTimeIST(member.removedAt)}` : ''}
              {member.removedBy ? ` by ${member.removedBy})` : member.removedAt ? ')' : ''}.
              Details and plan history stay here for 30 days before permanent deletion.
            </p>
            <p className="font-bold text-brand-dark">
              {formatRemovalCountdown(member.removedAt)}
            </p>
          </div>
        ) : member.status === 'expired' && member.daysLeft !== null ? (
          <div className="mt-4 border-2 border-brand bg-brand-light/40 p-3.5 text-[15px] space-y-1">
            <p className="font-bold text-brand-dark">
              {formatExpiredDeletionCountdown(member.daysLeft)}
            </p>
            <p className="text-ink">
              Expired memberships stay in the database for 7 days. Renew their plan or add days to keep this member active.
            </p>
          </div>
        ) : null}
      </Card>

      {/* Main Content + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        {/* Left: Tabs & Tab Body */}
        <div className="space-y-4 min-w-0">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Member sections"
            className="grid grid-cols-3 sm:flex border-b-2 border-ink gap-1"
          >
            {(
              [
                { id: 'plan', label: 'Plan' },
                { id: 'payments', label: `Payments (${detail.payments.length})` },
                { id: 'notes', label: `Notes (${detail.notes.length})` },
              ] as const
            ).map((item) => {
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    'min-h-[48px] px-2 sm:px-5 py-2.5 text-[14px] sm:text-base font-bold border-2 border-b-0 -mb-[2px] whitespace-nowrap text-center transition-colors cursor-pointer',
                    active
                      ? 'bg-white border-ink text-ink border-b-white'
                      : 'bg-sand border-transparent text-muted hover:text-ink'
                  )}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* Tab Panel: PLAN */}
          {tab === 'plan' ? (
            <div role="tabpanel" className="space-y-5">
              {member.currentMembership ? (
                <Card padding="lg">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <p className="text-[14px] font-bold uppercase tracking-wider text-muted">
                        Current plan
                      </p>
                      <h2 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
                        {member.currentMembership.planName}
                      </h2>
                      <p className="mt-1 text-base text-muted">
                        {formatDisplayDate(member.currentMembership.startDate)} →{' '}
                        {formatDisplayDate(member.currentMembership.endDate)}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-ink leading-none">
                        {formatDaysLeftText(member.daysLeft, member.status)}
                      </p>
                      {progressStats ? (
                        <p className="mt-1 text-[14px] text-muted">
                          {progressStats.totalDays} days total
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {progressStats ? (
                    <div className="mt-5">
                      <div className="h-3.5 w-full bg-sand border border-ink overflow-hidden">
                        <div
                          className={cn(
                            'h-full transition-all',
                            member.status === 'expired'
                              ? 'bg-brand'
                              : member.status === 'expiring'
                                ? 'bg-gold'
                                : 'bg-ink'
                          )}
                          style={{ width: `${progressStats.percentElapsed}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between text-[13px] text-muted">
                        <span>Start: {formatDisplayDate(member.currentMembership.startDate)}</span>
                        <span>End: {formatDisplayDate(member.currentMembership.endDate)}</span>
                      </div>
                    </div>
                  ) : null}
                </Card>
              ) : (
                <EmptyState
                  title="No active plan yet"
                  description="Pick a plan so this member can check in at the gym."
                  action={
                    <Button variant="primary" onClick={() => openRenew(member)}>
                      Choose a plan
                    </Button>
                  }
                />
              )}

              <div>
                <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink mb-3">
                  Plan &amp; days added history
                </h3>
                {combinedHistory.length === 0 ? (
                  <EmptyState
                    title="No plan history yet"
                    description="Renewals and days added will show up here."
                  />
                ) : (
                  <Card padding="none">
                    <ul className="divide-y divide-line">
                      {combinedHistory.map((item) => (
                        <li
                          key={item.id}
                          className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={cn(
                                  'border px-2 py-0.5 text-[12px] font-bold uppercase tracking-wider',
                                  item.kind === 'adjustment'
                                    ? 'border-gold bg-[#fef3c7] text-[#78350f]'
                                    : 'border-ink bg-sand text-ink'
                                )}
                              >
                                {item.kind === 'adjustment' ? 'Days added' : 'Plan'}
                              </span>
                              <span className="text-base font-bold text-ink">{item.title}</span>
                            </div>
                            <p className="mt-1 text-[15px] text-ink">{item.subtitle}</p>
                            <p className="text-[14px] text-muted">{item.meta}</p>
                          </div>
                          <span className="font-display text-2xl font-extrabold text-ink shrink-0">
                            {item.badge}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}
              </div>
            </div>
          ) : null}

          {/* Tab Panel: PAYMENTS */}
          {tab === 'payments' ? (
            <div role="tabpanel" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
                  Payment history
                </h2>
                {!member.isRemoved ? (
                  <Button
                    variant="secondary"
                    icon={<IndianRupee size={16} />}
                    onClick={() => openRecordPayment(member)}
                    className="w-full sm:w-auto"
                  >
                    Record payment
                  </Button>
                ) : null}
              </div>

              {detail.payments.length === 0 ? (
                <EmptyState
                  icon={<IndianRupee size={22} />}
                  title="No payments recorded yet"
                  description="Payments recorded during renewals or at the desk will show here."
                  action={
                    !member.isRemoved ? (
                      <Button variant="primary" onClick={() => openRecordPayment(member)}>
                        Record payment
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <Card padding="none">
                  <ul className="divide-y divide-line">
                    {detail.payments.map((pay) => (
                      <li
                        key={pay.id}
                        className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-bold text-ink">
                              {formatDisplayDate(pay.date)}
                            </span>
                            <span className="border border-ink bg-bg px-2 py-0.5 text-[13px] font-bold">
                              {pay.method}
                            </span>
                            {pay.planName ? (
                              <span className="text-[14px] text-muted">{pay.planName}</span>
                            ) : null}
                            {pay.cancelled ? (
                              <span className="border border-brand bg-brand-light/70 px-2 py-0.5 text-[13px] font-bold text-brand-dark">
                                Cancelled
                              </span>
                            ) : null}
                          </div>
                          <p className="text-[14px] text-muted mt-0.5">
                            Received by {pay.receivedBy}
                            {pay.note ? ` · ${pay.note}` : ''}
                          </p>
                          {pay.cancelled && pay.cancelReason ? (
                            <p className="text-[14px] text-brand-dark font-semibold mt-0.5">
                              Reason: {pay.cancelReason}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-1 sm:pt-0">
                          <p
                            className={cn(
                              'font-display text-2xl font-extrabold',
                              pay.cancelled ? 'line-through text-muted' : 'text-ink'
                            )}
                          >
                            {formatINR(pay.amount)}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            icon={<Printer size={15} />}
                            onClick={() => setReceiptPayment(pay)}
                          >
                            Receipt
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          ) : null}

          {/* Tab Panel: NOTES */}
          {tab === 'notes' ? (
            <div role="tabpanel" className="space-y-4">
              <Card padding="md">
                <form onSubmit={(e) => void handleAddNote(e)} className="space-y-3">
                  <Textarea
                    label="Staff-only note"
                    placeholder="Add a reminder for reception (members cannot see this)..."
                    value={noteText}
                    onChange={(e) => {
                      setNoteText(e.target.value)
                      if (noteError) setNoteError(null)
                    }}
                    error={noteError ?? undefined}
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="primary"
                      loading={addNoteMutation.isPending}
                      icon={<StickyNote size={16} />}
                      className="w-full sm:w-auto"
                    >
                      Save note
                    </Button>
                  </div>
                </form>
              </Card>

              {detail.notes.length === 0 ? (
                <EmptyState
                  icon={<StickyNote size={22} />}
                  title="No staff notes yet"
                  description="Use notes to remember preferred workout timings or follow-ups."
                />
              ) : (
                <Card padding="none">
                  <ul className="divide-y divide-line">
                    {detail.notes.map((n) => (
                      <li key={n.id} className="p-4">
                        <p className="text-base text-ink whitespace-pre-wrap">{n.text}</p>
                        <p className="mt-1.5 text-[14px] text-muted">
                          {n.author} · {formatDateTimeIST(n.createdAt)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          ) : null}
        </div>

        {/* Right: Small Details Side Panel */}
        <aside aria-label="Member details">
          <Card padding="md">
            <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-ink">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
                Member details
              </h2>
              <Button
                variant="outline"
                size="sm"
                icon={<Edit3 size={15} />}
                onClick={openEditDetails}
              >
                Edit
              </Button>
            </div>

            <dl className="mt-4 space-y-3.5 text-base">
              <div>
                <dt className="text-[13px] font-bold uppercase tracking-wider text-muted">
                  Email
                </dt>
                <dd className="mt-0.5 font-semibold text-ink break-all">{member.email}</dd>
              </div>
              <div>
                <dt className="text-[13px] font-bold uppercase tracking-wider text-muted">
                  Phone
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  <a href={getPhoneHref(member.phone)} className="hover:underline">
                    {member.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[13px] font-bold uppercase tracking-wider text-muted">
                  Joined on
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {formatDisplayDate(member.joinedAt)}
                </dd>
              </div>
              <div className="pt-2 border-t border-line">
                <dt className="text-[13px] font-bold uppercase tracking-wider text-muted">
                  Emergency contact
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {member.emergencyContactName || member.emergencyContactPhone ? (
                    <>
                      <span>{member.emergencyContactName ?? 'Contact'}</span>
                      {member.emergencyContactPhone ? (
                        <span className="block text-[15px] text-muted font-normal">
                          {member.emergencyContactPhone}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <span className="text-muted font-normal">Not added</span>
                  )}
                </dd>
              </div>
            </dl>
          </Card>
        </aside>
      </div>

      {/* Edit Member SidePanel */}
      <SidePanel
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit member details"
        subtitle={member.name}
        disableClose={updateMemberMutation.isPending}
      >
        <form onSubmit={(e) => void handleSaveDetails(e)} className="space-y-4">
          {editError ? (
            <div role="alert" className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark">
              {editError}
            </div>
          ) : null}

          <Input
            label="Full name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
          <Input
            label="Phone number"
            type="tel"
            inputMode="tel"
            value={editPhone}
            onChange={(e) => setEditPhone(e.target.value)}
          />
          <Input
            label="Email address"
            type="email"
            inputMode="email"
            value={editEmail}
            onChange={(e) => setEditEmail(e.target.value)}
          />
          <Input
            label="Emergency contact name"
            value={editEmergencyName}
            onChange={(e) => setEditEmergencyName(e.target.value)}
          />
          <Input
            label="Emergency contact phone"
            type="tel"
            inputMode="tel"
            value={editEmergencyPhone}
            onChange={(e) => setEditEmergencyPhone(e.target.value)}
          />

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={updateMemberMutation.isPending}
            >
              Save changes
            </Button>
            <Button
              variant="secondary"
              onClick={() => setEditOpen(false)}
              disabled={updateMemberMutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </SidePanel>

      <ReceiptDialog
        payment={receiptPayment}
        membership={
          receiptPayment?.membershipId
            ? detail.memberships.find((ms) => ms.id === receiptPayment.membershipId) ?? null
            : null
        }
        open={Boolean(receiptPayment)}
        onClose={() => setReceiptPayment(null)}
      />
    </div>
  )
}
