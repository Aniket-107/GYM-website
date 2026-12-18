import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Receipt,
  ShieldCheck,
  TrendingUp,
  User,
  X,
} from 'lucide-react'
import type { MemberNavSection, MemberProfile, MembershipInfo } from '../../data/memberData'
import { cn } from '../../lib/cn'

interface MemberSidebarProps {
  activeSection: MemberNavSection
  onSelectSection: (section: MemberNavSection) => void
  onLogoutClick: () => void
  member: MemberProfile
  membership: MembershipInfo
  mobileOpen: boolean
  onCloseMobile: () => void
}

const navItems: ReadonlyArray<{
  id: MemberNavSection
  label: string
  shortLabel: string
  icon: typeof LayoutDashboard
}> = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'progress', label: 'My Progress', shortLabel: 'Progress', icon: TrendingUp },
  { id: 'membership', label: 'Membership', shortLabel: 'Plan', icon: CreditCard },
  { id: 'payments', label: 'Payment History', shortLabel: 'Payments', icon: Receipt },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
]

export function MemberSidebar({
  activeSection,
  onSelectSection,
  onLogoutClick,
  member,
  membership,
  mobileOpen,
  onCloseMobile,
}: MemberSidebarProps) {
  const handleSelect = (section: MemberNavSection) => {
    onSelectSection(section)
    onCloseMobile()
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#111111] text-white">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center bg-[#e60000] font-display text-xl font-bold tracking-wider text-white border border-white/20">
              DP
            </div>
            <div>
              <p className="font-display text-xl font-bold tracking-wider uppercase leading-none text-white">
                Diamond Pro
              </p>
              <p className="mt-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#ffb703]">
                Member Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close member menu"
            className="grid h-11 w-11 place-items-center border border-white/20 text-white/80 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Member Summary Card */}
        <div className="mx-4 mt-5 border border-white/15 bg-[#1b1b1b] p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center bg-[#e60000] font-display text-lg font-bold text-white border border-white/20">
              {member.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-bold tracking-wide uppercase text-white">
                {member.name}
              </p>
              <p className="truncate text-xs text-white/60">{member.id}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ffb703]">
              <ShieldCheck size={14} />
              {membership.planName} Plan
            </span>
            <span className="bg-[#e60000] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {membership.status}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-white/55">
            Valid until <span className="font-semibold text-white/85">{membership.expiryDate}</span>
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="mt-5 px-3 space-y-1" aria-label="Member Dashboard Navigation">
          <p className="px-3 pb-1.5 text-[10px] font-bold tracking-[0.18em] text-white/40 uppercase">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={cn(
                  'group flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm font-semibold transition-all duration-150 cursor-pointer border-l-4',
                  isActive
                    ? 'border-[#e60000] bg-[#e60000] text-white'
                    : 'border-transparent text-white/75 hover:border-[#ffb703] hover:bg-white/5 hover:text-white',
                )}
              >
                <Icon
                  size={18}
                  className={cn(
                    'shrink-0 transition-colors',
                    isActive ? 'text-white' : 'text-white/60 group-hover:text-[#ffb703]',
                  )}
                />
                <span className="tracking-wide">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Logout Action */}
      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={() => {
            onCloseMobile()
            onLogoutClick()
          }}
          className="flex w-full items-center gap-3 border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/85 transition-colors hover:border-[#e60000] hover:bg-[#e60000] hover:text-white cursor-pointer"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-72 lg:shrink-0 bg-[#111111] border-r-2 border-[#111111]">
        <div className="sticky top-0 h-screen overflow-y-auto hide-scrollbar">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r-2 border-[#e60000] bg-[#111111] shadow-2xl overflow-y-auto pb-[env(safe-area-inset-bottom)]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Member Navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t-2 border-[#111111] bg-[#111111] pb-[env(safe-area-inset-bottom)] text-white lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex min-h-[54px] flex-col items-center justify-center gap-1 py-2 px-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                isActive ? 'bg-[#e60000] text-white' : 'text-white/75 hover:text-[#ffb703]',
              )}
            >
              <Icon size={17} />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          )
        })}
      </nav>
    </>
  )
}
