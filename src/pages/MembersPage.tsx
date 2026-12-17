import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Download,
  IndianRupee,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
  UserPlus,
  Users,
  UserX,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useFlows } from '../context/useFlows'
import { useMembers, usePlans, useRestoreMember } from '../data/hooks'
import type { MemberSummary } from '../data/types'
import {
  formatDateTimeIST,
  formatDisplayDate,
  formatExpiredDeletionCountdown,
  formatRemovalCountdown,
} from '../lib/dates'
import { downloadCSV, formatDaysLeftText, getInitials } from '../lib/format'
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorBanner,
  IconButton,
  SearchBox,
  Select,
  SkeletonCardList,
  StatusPill,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  useToast,
} from '../components/ui'

type FilterTab = 'all' | 'expiring' | 'expired' | 'removed'

export function MembersPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { openAddMember, openRenew, openAddDays, openRecordPayment, openRemoveMember } =
    useFlows()
  const { showToast } = useToast()
  const restoreMutation = useRestoreMember()

  const initialFilter = (searchParams.get('filter') as FilterTab | null) ?? 'all'
  const [search, setSearch] = useState(() => searchParams.get('search') ?? '')
  const [filter, setFilter] = useState<FilterTab>(
    initialFilter === 'expiring' ||
      initialFilter === 'expired' ||
      initialFilter === 'removed'
      ? initialFilter
      : 'all'
  )
  const [planId, setPlanId] = useState('all')
  const [sortBy, setSortBy] = useState<'name' | 'endDate'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [openMenu, setOpenMenu] = useState<{
    member: MemberSummary
    top?: number
    bottom?: number
    right: number
  } | null>(null)

  useEffect(() => {
    const paramFilter = searchParams.get('filter')
    const paramSearch = searchParams.get('search')
    if (
      paramFilter === 'expiring' ||
      paramFilter === 'expired' ||
      paramFilter === 'removed' ||
      paramFilter === 'all'
    ) {
      setFilter(paramFilter)
      setPage(1)
    }
    if (paramSearch !== null) {
      setSearch(paramSearch)
      setPage(1)
    }
  }, [searchParams])

  useEffect(() => {
    if (!openMenu) return

    const handleOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('[data-member-menu]') || target?.closest('[data-member-menu-trigger]')) {
        return
      }
      setOpenMenu(null)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null)
      }
    }
    const handleViewportChange = () => {
      setOpenMenu(null)
    }

    document.addEventListener('pointerdown', handleOutside)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleViewportChange, true)
    window.addEventListener('resize', handleViewportChange)
    return () => {
      document.removeEventListener('pointerdown', handleOutside)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleViewportChange, true)
      window.removeEventListener('resize', handleViewportChange)
    }
  }, [openMenu])

  const handleToggleMenu = (member: MemberSummary, triggerEl: HTMLElement) => {
    if (openMenu?.member.id === member.id) {
      setOpenMenu(null)
      return
    }
    const rect = triggerEl.getBoundingClientRect()
    const estimatedHeight = member.isRemoved ? 112 : 264
    const spaceBelow = window.innerHeight - rect.bottom
    const openAbove = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight + 12
    setOpenMenu({
      member,
      right: Math.max(8, window.innerWidth - rect.right),
      ...(openAbove
        ? { bottom: window.innerHeight - rect.top + 4 }
        : { top: rect.bottom + 4 }),
    })
  }

  const handleRestoreMember = async (member: MemberSummary) => {
    try {
      await restoreMutation.mutateAsync(member.id)
      showToast({
        title: `${member.name} restored`,
        tone: 'success',
      })
    } catch (err) {
      showToast({
        title: 'Could not restore member',
        description: err instanceof Error ? err.message : 'Try again.',
        tone: 'error',
      })
    }
  }

  const plansQuery = usePlans(false)
  const membersQuery = useMembers({
    search,
    filter,
    planId,
    sortBy,
    sortDir,
    page,
    pageSize: 25,
  })

  const members = useMemo(() => membersQuery.data?.items ?? [], [membersQuery.data?.items])
  const counts = membersQuery.data?.counts ?? { all: 0, expiring: 0, expired: 0, removed: 0 }
  const total = membersQuery.data?.total ?? 0
  const totalPages = membersQuery.data?.totalPages ?? 1

  const selectedMembers = useMemo(
    () => members.filter((m) => selectedIds.includes(m.id)),
    [members, selectedIds]
  )

  const planOptions = useMemo(() => {
    const base = [{ value: 'all', label: 'All plans' }]
    const list = plansQuery.data ?? []
    return [...base, ...list.map((p) => ({ value: p.id, label: p.name }))]
  }, [plansQuery.data])

  const handleFilterChange = (next: FilterTab) => {
    setFilter(next)
    setPage(1)
    setSelectedIds([])
    if (next === 'all') {
      setSearchParams({})
    } else {
      setSearchParams({ filter: next })
    }
  }

  const handleSort = (column: 'name' | 'endDate') => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(column)
      setSortDir('asc')
    }
    setPage(1)
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleSelectAllOnPage = () => {
    const pageIds = members.map((m) => m.id)
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)))
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])))
    }
  }

  const handleExportSelectedCSV = () => {
    const rows = selectedMembers.map((m) => [
      m.name,
      m.phone,
      m.email,
      m.planName,
      formatDisplayDate(m.endDate),
      formatDaysLeftText(m.daysLeft, m.status),
      m.status,
    ])
    downloadCSV(
      'diamond-pro-gym-members.csv',
      ['Name', 'Phone', 'Email', 'Plan', 'Ends on', 'Days left', 'Status'],
      rows
    )
  }

  const allOnPageSelected =
    members.length > 0 && members.every((m) => selectedIds.includes(m.id))

  return (
    <div className="space-y-5 pb-4">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
            Members
          </h1>
          <p className="mt-1 text-base text-muted">
            Find a member, renew their plan, or add days.
          </p>
        </div>
        <Button
          variant="primary"
          icon={<UserPlus size={18} />}
          onClick={openAddMember}
          className="w-full sm:w-auto"
        >
          Add member
        </Button>
      </div>

      {/* Filters & Search Bar */}
      <Card padding="md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <SearchBox
              value={search}
              onValueChange={(val) => {
                setSearch(val)
                setPage(1)
              }}
              placeholder="Filter members by name or phone"
            />
          </div>

          <div className="w-full lg:w-52 shrink-0">
            <Select
              label="Filter by plan"
              srOnlyLabel
              value={planId}
              onChange={(e) => {
                setPlanId(e.target.value)
                setPage(1)
              }}
              options={planOptions}
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <Chip active={filter === 'all'} onClick={() => handleFilterChange('all')}>
            All ({counts.all})
          </Chip>
          <Chip active={filter === 'expiring'} onClick={() => handleFilterChange('expiring')}>
            Expiring soon ({counts.expiring})
          </Chip>
          <Chip active={filter === 'expired'} onClick={() => handleFilterChange('expired')}>
            Expired ({counts.expired})
          </Chip>
          <Chip active={filter === 'removed'} onClick={() => handleFilterChange('removed')}>
            Removed ({counts.removed})
          </Chip>
        </div>
      </Card>

      {filter === 'expired' ? (
        <div className="border-2 border-brand bg-brand-light/40 px-4 py-3 text-[15px] text-ink">
          <strong>7-day expiry rule:</strong> Members whose membership stays expired for more than 7 days without a renewal or added days are permanently deleted from the database.
        </div>
      ) : filter === 'removed' ? (
        <div className="border-2 border-ink bg-sand px-4 py-3 text-[15px] text-ink">
          <strong>30-day retention:</strong> Removed member details are stored for 30 days so you can review receipts or restore them, then permanently deleted from the database.
        </div>
      ) : null}

      {membersQuery.isError ? (
        <ErrorBanner
          message={
            membersQuery.error instanceof Error
              ? membersQuery.error.message
              : 'Could not load members.'
          }
          onRetry={() => void membersQuery.refetch()}
        />
      ) : membersQuery.isLoading ? (
        <SkeletonCardList rows={6} />
      ) : members.length === 0 ? (
        <EmptyState
          icon={<Users size={24} />}
          title={
            filter === 'removed' && !search && planId === 'all'
              ? 'No removed members'
              : search || filter !== 'all' || planId !== 'all'
                ? 'No matching members'
                : 'No members yet. Add your first member.'
          }
          description={
            filter === 'removed' && !search && planId === 'all'
              ? 'Removed members appear here with their details and payment receipts kept intact.'
              : search || filter !== 'all' || planId !== 'all'
                ? 'Try clearing your search or switching filters.'
                : 'Add a member to set up their gym plan and payments.'
          }
          action={
            search || filter !== 'all' || planId !== 'all' ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('')
                  setPlanId('all')
                  handleFilterChange('all')
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button variant="primary" icon={<UserPlus size={18} />} onClick={openAddMember}>
                Add member
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table (lg+) */}
          <div className="hidden lg:block">
            <Table>
              <TableHead>
                <th scope="col" className="w-12 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all members on this page"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAllOnPage}
                    className="h-5 w-5 accent-ink cursor-pointer align-middle"
                  />
                </th>
                <TableHeaderCell
                  sortDirection={sortBy === 'name' ? sortDir : null}
                  onSort={() => handleSort('name')}
                >
                  Name
                </TableHeaderCell>
                <TableHeaderCell>Phone</TableHeaderCell>
                <TableHeaderCell>Plan</TableHeaderCell>
                <TableHeaderCell
                  sortDirection={sortBy === 'endDate' ? sortDir : null}
                  onSort={() => handleSort('endDate')}
                >
                  Ends on
                </TableHeaderCell>
                <TableHeaderCell>Days left</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell align="right">Actions</TableHeaderCell>
              </TableHead>
              <TableBody>
                {members.map((member) => {
                  const isSelected = selectedIds.includes(member.id)
                  const isMenuOpen = openMenu?.member.id === member.id
                  return (
                    <TableRow
                      key={member.id}
                      selected={isSelected}
                      onClick={() => navigate(`/members/${member.id}`)}
                    >
                      <td
                        className="px-3 py-3 text-center align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={`Select ${member.name}`}
                          checked={isSelected}
                          onChange={() => toggleSelect(member.id)}
                          className="h-5 w-5 accent-ink cursor-pointer align-middle"
                        />
                      </td>
                      <TableCell>
                        <div className="flex items-center gap-2.5 min-w-0 max-w-[205px]">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-ink bg-sand text-[13px] font-extrabold text-ink">
                            {getInitials(member.name)}
                          </span>
                          <span className="font-bold text-ink truncate" title={member.name}>
                            {member.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[15px]">
                        {member.phone}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-semibold">
                        {member.planName}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatDisplayDate(member.endDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {member.isRemoved ? (
                          <span className="text-[14px] font-semibold text-brand-dark">
                            {formatRemovalCountdown(member.removedAt)}
                          </span>
                        ) : member.status === 'expired' && member.daysLeft !== null ? (
                          <div>
                            <StatusPill
                              status={member.status}
                              daysLeft={member.daysLeft}
                              label={formatDaysLeftText(member.daysLeft, member.status)}
                            />
                            <p className="mt-0.5 text-[12px] font-semibold text-brand-dark">
                              {formatExpiredDeletionCountdown(member.daysLeft)}
                            </p>
                          </div>
                        ) : (
                          <StatusPill
                            status={member.status}
                            daysLeft={member.daysLeft}
                            label={formatDaysLeftText(member.daysLeft, member.status)}
                          />
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <StatusPill status={member.status} daysLeft={member.daysLeft} />
                      </TableCell>
                      <TableCell align="right">
                        <div
                          className="relative inline-block"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <IconButton
                            label={`Actions for ${member.name}`}
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                            data-member-menu-trigger="true"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleToggleMenu(member, e.currentTarget)
                            }}
                          >
                            <MoreHorizontal size={18} />
                          </IconButton>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile & Tablet Cards (< lg) */}
          <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
            {members.map((member) => {
              const isSelected = selectedIds.includes(member.id)
              const isMenuOpen = openMenu?.member.id === member.id
              return (
                <Card key={member.id} padding="md">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        aria-label={`Select ${member.name}`}
                        checked={isSelected}
                        onChange={() => toggleSelect(member.id)}
                        className="mt-1 h-5 w-5 shrink-0 accent-ink cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => navigate(`/members/${member.id}`)}
                        className="text-left min-w-0 cursor-pointer"
                      >
                        <p className="text-base font-bold text-ink break-words">
                          {member.name}
                        </p>
                        <p className="text-[14px] text-muted mt-0.5">
                          {member.planName} · {member.phone}
                          {member.endDate ? ` · Ends ${formatDisplayDate(member.endDate)}` : ''}
                        </p>
                      </button>
                    </div>

                    <div className="relative shrink-0">
                      <IconButton
                        label={`Actions for ${member.name}`}
                        aria-haspopup="menu"
                        aria-expanded={isMenuOpen}
                        data-member-menu-trigger="true"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleMenu(member, e.currentTarget)
                        }}
                      >
                        <MoreHorizontal size={18} />
                      </IconButton>
                    </div>
                  </div>

                  {member.isRemoved ? (
                    <div className="mt-2 space-y-0.5 text-[13px]">
                      {member.removedAt ? (
                        <p className="text-muted">
                          Removed on {formatDateTimeIST(member.removedAt)}
                          {member.removedBy ? ` by ${member.removedBy}` : ''}
                        </p>
                      ) : null}
                      <p className="font-semibold text-brand-dark">
                        {formatRemovalCountdown(member.removedAt)}
                      </p>
                    </div>
                  ) : null}

                  <div className="mt-3 pt-3 border-t border-line space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusPill
                        status={member.status}
                        daysLeft={member.daysLeft}
                        label={formatDaysLeftText(member.daysLeft, member.status)}
                      />
                      {member.status === 'expired' && member.daysLeft !== null ? (
                        <span className="text-[13px] font-semibold text-brand-dark">
                          {formatExpiredDeletionCountdown(member.daysLeft)}
                        </span>
                      ) : null}
                    </div>
                    {member.isRemoved ? (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          fullWidth
                          onClick={() => navigate(`/members/${member.id}`)}
                        >
                          Receipts &amp; info
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          fullWidth
                          icon={<RotateCcw size={15} />}
                          onClick={() => {
                            void restoreMutation.mutateAsync(member.id).then(() => {
                              showToast({
                                title: `${member.name} restored`,
                                tone: 'success',
                              })
                            })
                          }}
                        >
                          Restore
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          fullWidth
                          icon={<RefreshCw size={15} />}
                          onClick={() => openRenew(member)}
                        >
                          Renew
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          fullWidth
                          icon={<CalendarPlus size={15} />}
                          onClick={() => openAddDays([member])}
                        >
                          Add days
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="text-[15px] text-muted">
              Showing {(page - 1) * 25 + 1}–{Math.min(page * 25, total)} of {total} members
            </p>
            <div className="grid grid-cols-[1fr_auto_1fr] sm:flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                icon={<ChevronLeft size={16} />}
              >
                Previous
              </Button>
              <span className="px-3 text-center text-[15px] font-bold text-ink whitespace-nowrap">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <span>Next</span>
                <ChevronRight size={16} className="inline ml-1" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Conditional Bulk Selection Bar */}
      <AnimatePresence>
        {selectedIds.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.16 }}
            className="fixed bottom-[calc(64px+env(safe-area-inset-bottom))] lg:bottom-5 left-3 right-3 lg:left-[264px] lg:right-6 z-40 bg-ink text-white border-2 border-ink shadow-card p-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <span className="font-display text-xl font-extrabold uppercase tracking-wide">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex min-h-[40px] items-center gap-1 px-2.5 text-[14px] font-semibold text-white/80 hover:text-white cursor-pointer"
              >
                <X size={15} />
                <span>Clear</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={<CalendarPlus size={16} />}
                onClick={() =>
                  openAddDays(selectedMembers, () => {
                    setSelectedIds([])
                  })
                }
              >
                Add days to selected
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<Download size={16} />}
                onClick={handleExportSelectedCSV}
              >
                Export list (CSV)
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {openMenu
        ? createPortal(
            <MemberActionDropdown
              member={openMenu.member}
              position={{
                top: openMenu.top,
                bottom: openMenu.bottom,
                right: openMenu.right,
              }}
              onClose={() => setOpenMenu(null)}
              onOpenProfile={() => navigate(`/members/${openMenu.member.id}`)}
              onRestore={() => void handleRestoreMember(openMenu.member)}
              onRenew={() => openRenew(openMenu.member)}
              onAddDays={() => openAddDays([openMenu.member])}
              onRecordPayment={() => openRecordPayment(openMenu.member)}
              onRemove={() => openRemoveMember(openMenu.member)}
            />,
            document.body
          )
        : null}
    </div>
  )
}

function MemberActionDropdown({
  member,
  position,
  onClose,
  onOpenProfile,
  onRestore,
  onRenew,
  onAddDays,
  onRecordPayment,
  onRemove,
}: {
  member: MemberSummary
  position: { top?: number; bottom?: number; right: number }
  onClose: () => void
  onOpenProfile: () => void
  onRestore: () => void
  onRenew: () => void
  onAddDays: () => void
  onRecordPayment: () => void
  onRemove: () => void
}) {
  const style = {
    top: position.top,
    bottom: position.bottom,
    right: position.right,
  }

  if (member.isRemoved) {
    return (
      <div
        role="menu"
        data-member-menu="true"
        aria-label={`Actions for ${member.name}`}
        style={style}
        className="fixed w-56 bg-white border-2 border-ink shadow-card z-[60] py-1"
      >
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose()
            onOpenProfile()
          }}
          className="w-full min-h-[44px] px-3.5 py-2 text-left text-base font-semibold text-ink hover:bg-sand flex items-center gap-2.5 cursor-pointer"
        >
          <Users size={16} aria-hidden="true" />
          <span>Details &amp; receipts</span>
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose()
            onRestore()
          }}
          className="w-full min-h-[44px] px-3.5 py-2 text-left text-base font-semibold text-ink hover:bg-sand flex items-center gap-2.5 cursor-pointer"
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>Restore member</span>
        </button>
      </div>
    )
  }

  return (
    <div
      role="menu"
      data-member-menu="true"
      aria-label={`Actions for ${member.name}`}
      style={style}
      className="fixed w-56 bg-white border-2 border-ink shadow-card z-[60] py-1"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose()
          onOpenProfile()
        }}
        className="w-full min-h-[44px] px-3.5 py-2 text-left text-base font-semibold text-ink hover:bg-sand flex items-center gap-2.5 cursor-pointer"
      >
        <Users size={16} aria-hidden="true" />
        <span>Open profile</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose()
          onRenew()
        }}
        className="w-full min-h-[44px] px-3.5 py-2 text-left text-base font-semibold text-ink hover:bg-sand flex items-center gap-2.5 cursor-pointer"
      >
        <RefreshCw size={16} aria-hidden="true" />
        <span>Renew</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose()
          onAddDays()
        }}
        className="w-full min-h-[44px] px-3.5 py-2 text-left text-base font-semibold text-ink hover:bg-sand flex items-center gap-2.5 cursor-pointer"
      >
        <CalendarPlus size={16} aria-hidden="true" />
        <span>Add days</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose()
          onRecordPayment()
        }}
        className="w-full min-h-[44px] px-3.5 py-2 text-left text-base font-semibold text-ink hover:bg-sand flex items-center gap-2.5 cursor-pointer"
      >
        <IndianRupee size={16} aria-hidden="true" />
        <span>Record payment</span>
      </button>
      <div className="my-1 border-t border-line" />
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose()
          onRemove()
        }}
        className="w-full min-h-[44px] px-3.5 py-2 text-left text-base font-semibold text-brand-dark hover:bg-brand-light/40 flex items-center gap-2.5 cursor-pointer"
      >
        <UserX size={16} aria-hidden="true" />
        <span>Remove member</span>
      </button>
    </div>
  )
}
