import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarCheck,
  ChevronDown,
  ClipboardList,
  IndianRupee,
  LogOut,
  MoreHorizontal,
  Settings,
  UserCog,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useSearchMembers } from '../../data/hooks'
import { cn } from '../../lib/cn'
import { formatDaysLeftText, getInitials } from '../../lib/format'
import { Button, SearchBox, StatusPill } from '../ui'

interface NavItem {
  to: string
  label: string
  icon: typeof CalendarCheck
  ownerOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Today', icon: CalendarCheck },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/members/new', label: 'Add member', icon: UserPlus },
  { to: '/payments', label: 'Payments', icon: IndianRupee },
  { to: '/plans', label: 'Plans', icon: ClipboardList, ownerOnly: true },
  { to: '/staff', label: 'Staff', icon: UserCog, ownerOnly: true },
  { to: '/settings', label: 'Settings', icon: Settings, ownerOnly: true },
]

export function AdminLayout() {
  const { deskUser, activeRole, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false)

  const searchContainerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)

  const searchResultsQuery = useSearchMembers(searchQuery)

  const visibleNavItems = useMemo(
    () => NAV_ITEMS.filter((item) => !item.ownerOnly || activeRole === 'owner'),
    [activeRole]
  )

  // Close menus on route change
  useEffect(() => {
    setSearchFocused(false)
    setSearchQuery('')
    setUserMenuOpen(false)
    setMobileMoreOpen(false)
  }, [location.pathname])

  // Keyboard "/" focuses search bar, Escape closes popovers
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchFocused(false)
        setUserMenuOpen(false)
        setMobileMoreOpen(false)
        return
      }
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null
        const tag = target?.tagName.toLowerCase()
        const isEditable =
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          Boolean(target?.isContentEditable)
        if (!isEditable) {
          event.preventDefault()
          searchInputRef.current?.focus()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Pointer outside closes search dropdown and user menu (mouse + touch)
  useEffect(() => {
    const handlePointerOutside = (event: PointerEvent) => {
      const target = event.target as Node
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchFocused(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerOutside)
    return () => document.removeEventListener('pointerdown', handlePointerOutside)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  const handleSearchSubmit = (rawValue: string) => {
    const trimmed = rawValue.trim()
    if (!trimmed) {
      setSearchFocused(true)
      searchInputRef.current?.focus()
      return
    }
    const matches = searchResultsQuery.data ?? []
    if (matches.length === 1) {
      setSearchFocused(false)
      setSearchQuery('')
      searchInputRef.current?.blur()
      navigate(`/members/${matches[0].id}`)
      return
    }
    setSearchFocused(false)
    searchInputRef.current?.blur()
    navigate(`/members?search=${encodeURIComponent(trimmed)}`)
  }

  const userName = deskUser?.name ?? 'Staff'
  const initials = getInitials(userName)
  const showSearchDropdown = searchFocused && searchQuery.trim().length > 0

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      {/* Desktop Left Sidebar (240px) */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:w-[240px] lg:shrink-0 lg:flex-col bg-black text-white border-r-2 border-ink sticky top-0 h-screen no-print"
      >
        <div className="border-b border-white/15 px-5 py-5">
          <NavLink to="/" className="block group">
            <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-white leading-none group-hover:text-brand-light transition-colors">
              Diamond Pro Gym
            </p>
            <p className="mt-1.5 text-[13px] font-semibold uppercase tracking-widest text-white/60">
              Reception Desk
            </p>
          </NavLink>
        </div>

        <nav className="flex-1 py-4 flex flex-col gap-1" aria-label="Sidebar">
          {visibleNavItems.map((item) => {
            const Icon = item.icon
            const isMembersRoute =
              item.to === '/members' &&
              location.pathname.startsWith('/members') &&
              location.pathname !== '/members/new'
            const isAddMemberRoute =
              item.to === '/members/new' &&
              (location.pathname === '/members/new' || location.pathname === '/add-member')

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/' || item.to === '/members'}
                className={({ isActive }) => {
                  const active =
                    item.to === '/members'
                      ? isMembersRoute
                      : item.to === '/members/new'
                        ? isAddMemberRoute
                        : isActive
                  return cn(
                    'flex min-h-[48px] items-center gap-3 px-5 py-2.5 text-base font-semibold transition-colors border-l-4',
                    active
                      ? 'border-brand bg-soft-black text-white'
                      : 'border-transparent text-white/75 hover:bg-white/5 hover:text-white'
                  )
                }}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-white/15 px-5 py-4 text-[13px] text-white/65">
          <p className="font-semibold text-white">{userName}</p>
          <p className="mt-0.5 uppercase tracking-wider text-[12px]">
            Role: {activeRole === 'owner' ? 'Owner' : 'Staff'}
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-0">
        {/* Slim Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b-2 border-ink no-print">
          <div className="px-3 sm:px-6 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4">
            {/* Mobile Brand Badge (top-left on < sm) */}
            <NavLink to="/" className="sm:hidden min-w-0">
              <p className="font-display text-xl font-extrabold uppercase tracking-tight text-ink leading-none truncate">
                Diamond Pro Gym
              </p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted mt-0.5">
                {activeRole === 'owner' ? 'Owner Desk' : 'Reception Desk'}
              </p>
            </NavLink>

            {/* Search Box with live results (full-width row 2 on < sm phones) */}
            <div
              ref={searchContainerRef}
              className="relative order-last sm:order-none w-full sm:w-auto sm:flex-1 min-w-0 sm:max-w-xl"
            >
              <SearchBox
                ref={searchInputRef}
                value={searchQuery}
                onValueChange={(val) => {
                  setSearchQuery(val)
                  setSearchFocused(true)
                }}
                onSearchSubmit={handleSearchSubmit}
                onFocus={() => setSearchFocused(true)}
                shortcutHint="/"
                placeholder="Search by name or phone"
              />

              {showSearchDropdown ? (
                <div
                  role="region"
                  aria-label="Search results"
                  className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border-2 border-ink shadow-card max-h-[52vh] sm:max-h-[65vh] overflow-y-auto overscroll-contain"
                >
                  {searchResultsQuery.isLoading ? (
                    <div className="p-4 text-[15px] text-muted">Searching members...</div>
                  ) : searchResultsQuery.isError ? (
                    <div className="p-4 text-[15px] text-brand-dark font-semibold">
                      Could not search right now. Try again.
                    </div>
                  ) : (searchResultsQuery.data?.length ?? 0) === 0 ? (
                    <div className="p-4 text-[15px] text-muted">
                      No members found for &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <ul className="divide-y divide-line">
                      {searchResultsQuery.data?.map((member) => (
                        <li key={member.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchFocused(false)
                              setSearchQuery('')
                              navigate(`/members/${member.id}`)
                            }}
                            className="w-full text-left px-4 py-3 min-h-[52px] hover:bg-bg flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-base font-bold text-ink truncate">
                                {member.name}
                              </p>
                              <p className="text-[14px] text-muted">
                                {member.phone} · {member.planName}
                              </p>
                            </div>
                            <div className="shrink-0">
                              <StatusPill
                                status={member.status}
                                daysLeft={member.daysLeft}
                                label={formatDaysLeftText(member.daysLeft, member.status)}
                              />
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>

            {/* User Menu */}
            <div ref={userMenuRef} className="relative shrink-0">
              <button
                type="button"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="inline-flex min-h-[44px] items-center gap-2 border-2 border-ink bg-white px-2.5 py-1.5 hover:bg-sand cursor-pointer"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center bg-ink text-white text-[13px] font-extrabold">
                  {initials}
                </span>
                <span className="inline-block border border-ink bg-bg px-2 py-0.5 text-[12px] font-bold uppercase tracking-wider text-ink">
                  {activeRole === 'owner' ? 'Owner' : 'Staff'}
                </span>
                <ChevronDown size={16} className="text-ink" aria-hidden="true" />
              </button>

              {userMenuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-1.5 w-64 max-w-[calc(100vw-1.5rem)] bg-white border-2 border-ink shadow-card z-50"
                >
                  <div className="border-b border-line px-4 py-3">
                    <p className="text-base font-bold text-ink truncate">{userName}</p>
                    <p className="text-[14px] text-muted truncate">{deskUser?.email}</p>
                  </div>

                  <div className="p-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleSignOut()}
                      className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 text-base font-semibold text-brand-dark hover:bg-brand-light/40 cursor-pointer"
                    >
                      <LogOut size={18} aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-3 sm:px-6 py-5 sm:py-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile & Tablet Bottom Tab Bar (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-black text-white border-t-2 border-ink grid grid-cols-5 pb-[env(safe-area-inset-bottom)] no-print"
      >
        <MobileTabLink to="/" label="Today" icon={CalendarCheck} end />
        <MobileTabLink
          to="/members"
          label="Members"
          icon={Users}
          activeOverride={
            location.pathname.startsWith('/members') &&
            location.pathname !== '/members/new'
          }
        />
        <MobileTabLink
          to="/members/new"
          label="Add"
          icon={UserPlus}
          activeOverride={
            location.pathname === '/members/new' || location.pathname === '/add-member'
          }
        />
        <MobileTabLink to="/payments" label="Payments" icon={IndianRupee} />
        <button
          type="button"
          onClick={() => setMobileMoreOpen((prev) => !prev)}
          aria-expanded={mobileMoreOpen}
          className={cn(
            'flex flex-col items-center justify-center min-h-[58px] px-1 py-1.5 text-[12px] font-semibold border-t-4 cursor-pointer',
            mobileMoreOpen
              ? 'border-brand text-white bg-soft-black'
              : 'border-transparent text-white/80'
          )}
        >
          <MoreHorizontal size={20} aria-hidden="true" />
          <span className="mt-1 leading-none">More</span>
        </button>
      </nav>

      {/* Mobile "More" Sheet */}
      {mobileMoreOpen ? (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/60 no-print">
          <div
            className="fixed inset-0"
            aria-hidden="true"
            onClick={() => setMobileMoreOpen(false)}
          />
          <div className="relative z-10 bg-white border-t-2 border-ink p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-3">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <p className="text-base font-bold text-ink">{userName}</p>
                <p className="text-[14px] text-muted">
                  Signed in as {activeRole === 'owner' ? 'Owner' : 'Staff'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMoreOpen(false)}
                className="inline-flex h-[44px] w-[44px] items-center justify-center border-2 border-ink bg-white hover:bg-sand cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {activeRole === 'owner' ? (
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/plans')}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1.5 min-h-[72px] border-2 px-2 py-2.5 text-[13px] font-bold transition-colors cursor-pointer',
                    location.pathname === '/plans'
                      ? 'border-ink bg-ink text-white'
                      : 'border-ink bg-bg text-ink hover:bg-sand'
                  )}
                >
                  <ClipboardList size={20} aria-hidden="true" />
                  <span>Plans</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/staff')}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1.5 min-h-[72px] border-2 px-2 py-2.5 text-[13px] font-bold transition-colors cursor-pointer',
                    location.pathname.startsWith('/staff')
                      ? 'border-ink bg-ink text-white'
                      : 'border-ink bg-bg text-ink hover:bg-sand'
                  )}
                >
                  <UserCog size={20} aria-hidden="true" />
                  <span>Staff</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/settings')}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1.5 min-h-[72px] border-2 px-2 py-2.5 text-[13px] font-bold transition-colors cursor-pointer',
                    location.pathname === '/settings'
                      ? 'border-ink bg-ink text-white'
                      : 'border-ink bg-bg text-ink hover:bg-sand'
                  )}
                >
                  <Settings size={20} aria-hidden="true" />
                  <span>Settings</span>
                </button>
              </div>
            ) : null}

            <Button
              variant="outline"
              fullWidth
              icon={<LogOut size={18} />}
              onClick={() => void handleSignOut()}
              className="text-brand-dark border-brand"
            >
              Sign out
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function MobileTabLink({
  to,
  label,
  icon: Icon,
  end = false,
  activeOverride,
}: {
  to: string
  label: string
  icon: typeof CalendarCheck
  end?: boolean
  activeOverride?: boolean
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => {
        const active = activeOverride !== undefined ? activeOverride : isActive
        return cn(
          'flex flex-col items-center justify-center min-h-[58px] px-1 py-1.5 text-[12px] font-semibold border-t-4 transition-colors',
          active
            ? 'border-brand bg-soft-black text-white'
            : 'border-transparent text-white/75 hover:text-white'
        )
      }}
    >
      <Icon size={20} aria-hidden="true" />
      <span className="mt-1 leading-none">{label}</span>
    </NavLink>
  )
}
