import type { MemberLifecycleStatus } from '../data/types'

/**
 * Formats an INR integer using Indian digit grouping, e.g. ₹1,24,500.
 */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount)
  const sign = rounded < 0 ? '-' : ''
  const absFormatted = Math.abs(rounded).toLocaleString('en-IN')
  return `${sign}₹${absFormatted}`
}

/**
 * Normalizes an Indian phone number to "+91 98765 43210".
 */
export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  let ten = digits
  if (digits.length === 12 && digits.startsWith('91')) {
    ten = digits.slice(2)
  } else if (digits.length === 11 && digits.startsWith('0')) {
    ten = digits.slice(1)
  } else if (digits.length > 10) {
    ten = digits.slice(-10)
  }
  if (ten.length === 10) {
    return `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`
  }
  return raw.trim()
}

/**
 * Extracts raw 10-digit Indian mobile number for tel: links or matching.
 */
export function extractPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2)
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1)
  }
  return digits
}

/**
 * Returns a tel:+91XXXXXXXXXX link.
 */
export function getPhoneHref(raw: string): string {
  const ten = extractPhoneDigits(raw)
  return ten.length === 10 ? `tel:+91${ten}` : `tel:${raw.replace(/\s+/g, '')}`
}

/**
 * Computes two-letter uppercase initials from a person's full name.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'DP'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
}

/**
 * Human-readable days-left copy for tables and cards.
 */
export function formatDaysLeftText(daysLeft: number | null, status: MemberLifecycleStatus): string {
  if (status === 'paused') return 'Paused'
  if (status === 'removed') return 'Removed'
  if (daysLeft === null || status === 'none') return 'No plan'
  if (daysLeft === 0) return 'Ends today'
  if (daysLeft === 1) return 'Ends tomorrow'
  if (daysLeft > 1) return `${daysLeft} days left`
  if (daysLeft === -1) return 'Expired yesterday'
  return `Expired ${Math.abs(daysLeft)} days ago`
}

/**
 * Escapes and downloads rows as a UTF-8 CSV file.
 */
export function downloadCSV(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (value: string | number): string => {
    const str = String(value)
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ]
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
