import { addDays, differenceInCalendarDays, format } from 'date-fns'

export const GYM_TIMEZONE = 'Asia/Kolkata'

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Kolkata timezone.
 */
export function getTodayIST(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: GYM_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

/**
 * Parses a YYYY-MM-DD string into a local noon Date to avoid UTC offset drift.
 */
export function parseISODate(isoDate: string): Date {
  const parts = isoDate.split('-').map(Number)
  const year = parts[0] ?? 2026
  const month = (parts[1] ?? 1) - 1
  const day = parts[2] ?? 1
  return new Date(year, month, day, 12, 0, 0, 0)
}

/**
 * Converts a local Date back to YYYY-MM-DD.
 */
export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/**
 * Adds a signed number of days to a YYYY-MM-DD string and returns YYYY-MM-DD.
 */
export function addDaysToISO(isoDate: string, days: number): string {
  return toISODate(addDays(parseISODate(isoDate), days))
}

/**
 * Calendar difference in days: targetISO - baseISO.
 */
export function diffCalendarDays(targetISO: string, baseISO: string = getTodayIST()): number {
  return differenceInCalendarDays(parseISODate(targetISO), parseISODate(baseISO))
}

/**
 * Formats a YYYY-MM-DD date as "12 Jan 2027".
 */
export function formatDisplayDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '—'
  return format(parseISODate(isoDate), 'd MMM yyyy')
}

/**
 * Formats today's full header date in Asia/Kolkata, e.g. "Sunday, 6 Dec 2026".
 */
export function formatTodayHeaderIST(): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: GYM_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date())
}

/**
 * Formats an ISO timestamp string in Asia/Kolkata, e.g. "6 Dec 2026, 5:20 pm".
 */
export function formatDateTimeIST(isoTimestamp: string): string {
  const date = new Date(isoTimestamp)
  if (Number.isNaN(date.getTime())) return isoTimestamp
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: GYM_TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

/**
 * Returns YYYY-MM for a YYYY-MM-DD date.
 */
export function getYearMonth(isoDate: string): string {
  return isoDate.slice(0, 7)
}

/**
 * Returns start and end YYYY-MM-DD bounds for this month or last month in IST.
 */
export function getMonthRangeIST(offsetMonths: 0 | -1): { start: string; end: string; label: string } {
  const today = parseISODate(getTodayIST())
  const year = today.getFullYear()
  const month = today.getMonth() + offsetMonths
  const firstDay = new Date(year, month, 1, 12, 0, 0, 0)
  const lastDay = new Date(year, month + 1, 0, 12, 0, 0, 0)
  return {
    start: toISODate(firstDay),
    end: toISODate(lastDay),
    label: format(firstDay, 'MMM yyyy'),
  }
}

/**
 * Returns the last N months (oldest first) as { ym, label, isCurrent }.
 */
export const REMOVED_RETENTION_DAYS = 30
export const EXPIRED_RETENTION_DAYS = 7

export function formatExpiredDeletionCountdown(daysLeft: number | null): string | null {
  if (daysLeft === null || daysLeft >= 0) return null
  const daysUntilDelete = EXPIRED_RETENTION_DAYS + 1 + daysLeft
  if (daysUntilDelete <= 0) return 'Deletes permanently today'
  if (daysUntilDelete === 1) return 'Deletes permanently tomorrow'
  return `Deletes permanently in ${daysUntilDelete} days`
}

export function getRemovedDaysLeft(removedAt?: string | null): number | null {
  if (!removedAt) return null
  const removedMs = new Date(removedAt).getTime()
  if (Number.isNaN(removedMs)) return null
  const purgeAtMs = removedMs + REMOVED_RETENTION_DAYS * 24 * 60 * 60 * 1000
  const remainingMs = purgeAtMs - Date.now()
  if (remainingMs <= 0) return 0
  return Math.ceil(remainingMs / (24 * 60 * 60 * 1000))
}

export function formatRemovalCountdown(removedAt?: string | null): string {
  const days = getRemovedDaysLeft(removedAt)
  if (days === null) return `Stored for ${REMOVED_RETENTION_DAYS} days`
  if (days === 0) return 'Deletes permanently today'
  if (days === 1) return 'Deletes permanently in 1 day'
  return `Deletes permanently in ${days} days`
}

export function getRecentMonthsIST(count: number): Array<{ ym: string; label: string; isCurrent: boolean; start: string }> {
  const today = parseISODate(getTodayIST())
  const result: Array<{ ym: string; label: string; isCurrent: boolean; start: string }> = []
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1, 12, 0, 0, 0)
    result.push({
      ym: format(d, 'yyyy-MM'),
      label: format(d, 'MMM'),
      isCurrent: i === 0,
      start: toISODate(d),
    })
  }
  return result
}
