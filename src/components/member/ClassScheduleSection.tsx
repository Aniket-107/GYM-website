import { useState } from 'react'
import { Calendar, Check, Clock, MapPin, Users } from 'lucide-react'
import type { GymClass } from '../../data/memberData'
import { cn } from '../../lib/cn'

interface ClassScheduleSectionProps {
  classes: GymClass[]
  onToggleBooking: (classId: string) => void
}

const categories = ['All', 'Strength', 'HIIT', 'Mobility', 'Conditioning'] as const

export function ClassScheduleSection({ classes, onToggleBooking }: ClassScheduleSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof categories)[number]>('All')

  const filteredClasses =
    selectedCategory === 'All'
      ? classes
      : classes.filter((item) => item.category === selectedCategory)

  const bookedCount = classes.filter((c) => c.booked).length

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <section className="border-2 border-[#111111] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
              Studio & Turf Sessions
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-wide text-[#111111]">
              Gym Class Schedule
            </h2>
            <p className="mt-1 text-sm text-[#666666]">
              Reserve your spot up to 7 days in advance. Bookings sync directly with your Dashboard.
            </p>
          </div>

          <div className="border-2 border-[#111111] bg-[#ffb703] px-4 py-2.5 text-[#111111]">
            <p className="text-[10px] font-bold uppercase tracking-widest">Active Bookings</p>
            <p className="font-display text-2xl font-bold leading-none mt-0.5">
              {bookedCount} {bookedCount === 1 ? 'Class' : 'Classes'} Reserved
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#cccccc] pt-4">
          {categories.map((category) => {
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'border-2 border-[#111111] px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer',
                  active
                    ? 'bg-[#e60000] text-white shadow-[2px_2px_0px_0px_#111111]'
                    : 'bg-white text-[#111111] hover:bg-[#f4f4f4]',
                )}
              >
                {category}
              </button>
            )
          })}
        </div>
      </section>

      {/* Class Cards Grid */}
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredClasses.map((gymClass) => {
          const spotsText =
            gymClass.spotsLeft <= 4 ? `Only ${gymClass.spotsLeft} spots left` : `${gymClass.spotsLeft} / ${gymClass.spotsTotal} spots open`

          return (
            <article
              key={gymClass.id}
              className="flex flex-col justify-between border-2 border-[#111111] bg-white p-5 shadow-[4px_4px_0px_0px_#111111]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-[#111111] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    {gymClass.category}
                  </span>
                  <span
                    className={cn(
                      'px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border border-[#111111]',
                      gymClass.booked
                        ? 'bg-[#ffb703] text-[#111111]'
                        : gymClass.spotsLeft <= 4
                          ? 'bg-[#e60000]/10 text-[#e60000]'
                          : 'bg-[#f4f4f4] text-[#111111]',
                    )}
                  >
                    {gymClass.booked ? 'Booked' : spotsText}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide text-[#111111]">
                  {gymClass.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#e60000] uppercase tracking-wider">
                  Coach: {gymClass.instructor}
                </p>

                <dl className="mt-4 space-y-2 border-t border-[#cccccc] pt-3 text-xs text-[#666666]">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-[#111111]" />
                    <dt className="sr-only">Day</dt>
                    <dd className="font-semibold text-[#111111]">
                      {gymClass.day} · {gymClass.time}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-[#111111]" />
                    <dt className="sr-only">Duration</dt>
                    <dd>{gymClass.duration}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-[#111111]" />
                    <dt className="sr-only">Location</dt>
                    <dd>{gymClass.studio}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-[#111111]" />
                    <dt className="sr-only">Capacity</dt>
                    <dd>
                      {gymClass.spotsTotal - gymClass.spotsLeft} / {gymClass.spotsTotal} registered
                    </dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => onToggleBooking(gymClass.id)}
                className={cn(
                  'mt-5 flex w-full items-center justify-center gap-2 border-2 border-[#111111] py-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer',
                  gymClass.booked
                    ? 'bg-[#111111] text-white hover:bg-[#222222]'
                    : 'bg-[#e60000] text-white shadow-[3px_3px_0px_0px_#111111] hover:bg-[#b30000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
                )}
              >
                {gymClass.booked ? (
                  <>
                    <Check size={15} className="text-[#ffb703]" />
                    Booked · Cancel Spot
                  </>
                ) : (
                  'Book Class'
                )}
              </button>
            </article>
          )
        })}
      </section>
    </div>
  )
}
