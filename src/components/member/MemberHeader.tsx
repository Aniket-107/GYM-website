import { useState, useRef, useEffect } from 'react'
import { Bell, Flame, Menu, User } from 'lucide-react'
import type {
  GymAnnouncement,
  MemberNavSection,
  MemberProfile,
  MembershipInfo,
} from '../../data/memberData'

interface MemberHeaderProps {
  member: MemberProfile
  membership: MembershipInfo
  activeSection: MemberNavSection
  streakDays: number
  announcements: GymAnnouncement[]
  onOpenMobileMenu: () => void
  onNavigate: (section: MemberNavSection) => void
}

const sectionMeta: Record<MemberNavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Member Dashboard',
    subtitle: 'Track your activity, streak, and active membership at a glance.',
  },
  progress: {
    title: 'My Progress',
    subtitle: 'Review your monthly attendance, body weight, and active streak.',
  },
  membership: {
    title: 'Membership',
    subtitle: 'Manage your plan benefits, renewal cycle, and digital member pass.',
  },
  payments: {
    title: 'Payment History',
    subtitle: 'View past invoices, billing dates, and payment receipts.',
  },
  profile: {
    title: 'Profile & Settings',
    subtitle: 'Keep your contact details, coach pairing, and training preferences updated.',
  },
}

export function MemberHeader({
  member,
  membership,
  activeSection,
  streakDays,
  announcements,
  onOpenMobileMenu,
  onNavigate,
}: MemberHeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const meta = sectionMeta[activeSection]
  const firstName = member.name.split(' ')[0] || member.name
  const unreadCount = announcements.filter((a) => a.isNew).length

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="relative z-20 border-b-2 border-[#111111] bg-white px-3.5 py-3.5 sm:px-6 sm:py-4 lg:px-8">
      <div className="flex items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open member sidebar"
            className="grid h-11 w-11 sm:h-10 sm:w-10 shrink-0 place-items-center border-2 border-[#111111] bg-[#111111] text-white transition-colors hover:bg-[#e60000] hover:border-[#e60000] lg:hidden cursor-pointer"
          >
            <Menu size={20} />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#e60000] px-2 py-0.5 text-[10px] font-bold tracking-[0.15em] text-white uppercase">
                {meta.title}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 border border-[#111111] bg-[#ffb703]/20 px-2 py-0.5 text-[11px] font-bold text-[#111111]">
                <Flame size={12} className="text-[#e60000]" />
                {streakDays}-Day Streak
              </span>
            </div>
            <h1 className="mt-1 truncate font-display text-lg sm:text-3xl font-bold tracking-wide text-[#111111] uppercase leading-tight">
              Welcome back, <span className="text-[#e60000]">{firstName}</span>
            </h1>
            <p className="hidden md:block text-xs text-[#666666]">{meta.subtitle}</p>
          </div>
        </div>

        {/* Right Controls: Notifications & Profile */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Notification Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Toggle notifications"
              className="relative grid h-11 w-11 sm:h-10 sm:w-10 place-items-center border-2 border-[#111111] bg-white text-[#111111] shadow-[2px_2px_0px_0px_#111111] transition-all hover:bg-[#f4f4f4] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 grid h-5 w-5 place-items-center border border-[#111111] bg-[#e60000] text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="fixed inset-x-3.5 top-20 sm:absolute sm:inset-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 border-2 border-[#111111] bg-white p-4 shadow-[4px_4px_0px_0px_#111111] sm:shadow-[6px_6px_0px_0px_#111111] z-50">
                <div className="flex items-center justify-between border-b border-[#cccccc] pb-2.5">
                  <p className="font-display text-base font-bold uppercase tracking-wide text-[#111111]">
                    Notifications
                  </p>
                  <span className="bg-[#ffb703] px-2 py-0.5 text-[10px] font-bold uppercase text-[#111111]">
                    {unreadCount} New
                  </span>
                </div>
                <ul className="mt-3 space-y-2.5 max-h-64 overflow-y-auto">
                  {announcements.map((item) => (
                    <li key={item.id} className="border-b border-[#e8e8e8] pb-2.5 last:border-b-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#e60000]">
                          {item.category}
                        </span>
                        <span className="text-[10px] text-[#666666]">{item.date}</span>
                      </div>
                      <p className="mt-0.5 text-xs font-bold text-[#111111]">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#666666] line-clamp-2">{item.summary}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Profile Trigger */}
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Open profile"
            className="flex h-11 sm:h-auto items-center gap-2.5 border-2 border-[#111111] bg-white px-2 sm:px-3 py-1.5 shadow-[2px_2px_0px_0px_#111111] transition-all hover:bg-[#f4f4f4] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer"
          >
            <div className="grid h-7 w-7 place-items-center bg-[#111111] font-display text-xs font-bold text-white">
              {member.avatarInitials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold leading-none text-[#111111]">{member.name}</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#e60000]">
                {membership.planName} · {membership.status}
              </p>
            </div>
            <User size={14} className="hidden sm:block text-[#666666]" />
          </button>
        </div>
      </div>
    </header>
  )
}
