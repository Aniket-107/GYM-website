import { supabase } from '../lib/supabase'
import {
  diffCalendarDays,
  formatDateTimeIST,
  getRecentMonthsIST,
  getTodayIST,
  getYearMonth,
} from '../lib/dates'
import { extractPhoneDigits, formatPhone } from '../lib/format'
import type {
  AddDaysInput,
  AddMemberInput,
  AddMemberResult,
  AddStaffInput,
  Adjustment,
  GymSettings,
  ListMembersParams,
  ListMembersResult,
  ListPaymentsParams,
  ListPaymentsResult,
  Member,
  MemberDetail,
  MemberLifecycleStatus,
  MemberNote,
  MemberSummary,
  Membership,
  Payment,
  PaymentMethod,
  Plan,
  RecordPaymentInput,
  RenewMembershipInput,
  RenewMembershipResult,
  SavePlanInput,
  SetStaffPasswordInput,
  StaffRole,
  StaffUser,
  TodaySummary,
} from './types'

interface DbPlanRow {
  id: string
  name: string
  price: number
  duration_days: number
  period_label: string
  features: string[] | null
  active: boolean
  featured: boolean | null
}

interface DbMemberRow {
  id: string
  name: string
  phone: string
  email: string
  joined_at: string
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  is_paused: boolean
  is_removed: boolean
  removed_at: string | null
  removed_by: string | null
}

interface DbMembershipRow {
  id: string
  member_id: string
  plan_id: string | null
  plan_name: string
  price_paid: number
  start_date: string
  end_date: string
  created_at: string
  created_by: string
}

interface DbAdjustmentRow {
  id: string
  member_id: string
  membership_id: string
  days: number
  previous_end_date: string
  new_end_date: string
  reason: string
  created_at: string
  created_by: string
}

interface DbPaymentRow {
  id: string
  member_id: string | null
  member_name: string
  member_phone: string
  membership_id: string | null
  plan_name: string | null
  amount: number
  method: PaymentMethod
  date: string
  created_at: string
  received_by: string
  note: string | null
  cancelled: boolean
  cancel_reason: string | null
  cancelled_by: string | null
  cancelled_at: string | null
}

interface DbMemberNoteRow {
  id: string
  member_id: string
  text: string
  author: string
  created_at: string
}

interface DbStaffRow {
  id: string
  name: string
  email: string
  phone: string
  role: StaffRole
  active: boolean
  last_active: string
}

interface DbGymSettingsRow {
  id: number
  gym_name: string
  phone: string
  address: string
  reminder_days: number[] | null
}

interface PostgrestErrorLike {
  message?: string
  code?: string
  details?: string
}

function throwIfError(error: PostgrestErrorLike | null, fallback: string): void {
  if (!error) return
  throw new Error(error.message || fallback)
}

function mapPlan(row: DbPlanRow): Plan {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    durationDays: row.duration_days,
    periodLabel: row.period_label,
    features: Array.isArray(row.features) ? [...row.features] : [],
    active: row.active,
    featured: Boolean(row.featured),
  }
}

function mapMember(row: DbMemberRow): Member {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    joinedAt: row.joined_at,
    emergencyContactName: row.emergency_contact_name ?? undefined,
    emergencyContactPhone: row.emergency_contact_phone ?? undefined,
    isPaused: row.is_paused,
    isRemoved: row.is_removed,
    removedAt: row.removed_at ?? undefined,
    removedBy: row.removed_by ?? undefined,
  }
}

function mapMembership(row: DbMembershipRow): Membership {
  return {
    id: row.id,
    memberId: row.member_id,
    planId: row.plan_id,
    planName: row.plan_name,
    pricePaid: row.price_paid,
    startDate: row.start_date,
    endDate: row.end_date,
    createdAt: row.created_at,
    createdBy: row.created_by,
  }
}

function mapAdjustment(row: DbAdjustmentRow): Adjustment {
  return {
    id: row.id,
    memberId: row.member_id,
    membershipId: row.membership_id,
    days: row.days,
    previousEndDate: row.previous_end_date,
    newEndDate: row.new_end_date,
    reason: row.reason,
    createdAt: row.created_at,
    createdBy: row.created_by,
  }
}

function mapPayment(row: DbPaymentRow, memberRemoved?: boolean): Payment {
  return {
    id: row.id,
    memberId: row.member_id,
    memberName: row.member_name,
    memberPhone: row.member_phone,
    membershipId: row.membership_id ?? undefined,
    planName: row.plan_name ?? undefined,
    amount: row.amount,
    method: row.method,
    date: row.date,
    createdAt: row.created_at,
    receivedBy: row.received_by,
    note: row.note ?? undefined,
    cancelled: row.cancelled,
    cancelReason: row.cancel_reason ?? undefined,
    cancelledBy: row.cancelled_by ?? undefined,
    cancelledAt: row.cancelled_at ?? undefined,
    memberRemoved,
  }
}

function mapNote(row: DbMemberNoteRow): MemberNote {
  return {
    id: row.id,
    memberId: row.member_id,
    text: row.text,
    author: row.author,
    createdAt: row.created_at,
  }
}

function mapStaff(row: DbStaffRow): StaffUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    active: row.active,
    lastActive: row.last_active ? formatDateTimeIST(row.last_active) : 'Active',
  }
}

function mapSettings(row: DbGymSettingsRow): GymSettings {
  return {
    gymName: row.gym_name,
    phone: row.phone,
    address: row.address,
    reminderDays:
      Array.isArray(row.reminder_days) && row.reminder_days.length > 0
        ? row.reminder_days
        : [7, 3, 1],
  }
}

function computeStatus(
  member: Member,
  membership: Membership | null,
  today: string
): {
  status: MemberLifecycleStatus
  daysLeft: number | null
} {
  if (member.isRemoved) {
    return { status: 'removed', daysLeft: null }
  }
  if (!membership) {
    return { status: member.isPaused ? 'paused' : 'none', daysLeft: null }
  }
  const daysLeft = diffCalendarDays(membership.endDate, today)
  if (member.isPaused) {
    return { status: 'paused', daysLeft }
  }
  if (daysLeft < 0) {
    return { status: 'expired', daysLeft }
  }
  if (daysLeft <= 7) {
    return { status: 'expiring', daysLeft }
  }
  return { status: 'active', daysLeft }
}

function toMemberSummary(
  member: Member,
  currentMembership: Membership | null,
  today: string = getTodayIST()
): MemberSummary {
  const { status, daysLeft } = computeStatus(member, currentMembership, today)
  return {
    ...member,
    currentMembership,
    planId: currentMembership?.planId ?? null,
    planName: currentMembership?.planName ?? 'No plan',
    startDate: currentMembership?.startDate ?? null,
    endDate: currentMembership?.endDate ?? null,
    daysLeft,
    status,
  }
}

function indexLatestMemberships(rows: DbMembershipRow[]): Map<string, Membership> {
  const map = new Map<string, Membership>()
  const sorted = [...rows].map(mapMembership).sort((a, b) => {
    if (a.endDate !== b.endDate) return b.endDate.localeCompare(a.endDate)
    return b.createdAt.localeCompare(a.createdAt)
  })
  for (const ms of sorted) {
    if (!map.has(ms.memberId)) {
      map.set(ms.memberId, ms)
    }
  }
  return map
}

async function fetchMemberSummaryById(memberId: string): Promise<MemberSummary> {
  const [memberRes, membershipRes] = await Promise.all([
    supabase.from('members').select('*').eq('id', memberId).single(),
    supabase
      .from('memberships')
      .select('*')
      .eq('member_id', memberId)
      .order('end_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1),
  ])

  throwIfError(memberRes.error, 'Member not found.')
  throwIfError(membershipRes.error, 'Could not load membership.')

  const member = mapMember(memberRes.data as DbMemberRow)
  const latestRow = ((membershipRes.data ?? []) as DbMembershipRow[])[0]
  return toMemberSummary(member, latestRow ? mapMembership(latestRow) : null)
}

async function runMaintenancePurges(): Promise<void> {
  await Promise.allSettled([
    supabase.rpc('rpc_purge_expired_removed_members'),
    supabase.rpc('rpc_purge_expired_members'),
  ])
}

export async function getTodaySummary(): Promise<TodaySummary> {
  const today = getTodayIST()
  const currentYM = getYearMonth(today)

  await runMaintenancePurges()

  const [membersRes, membershipsRes, todayPaymentsRes, latestPaymentsRes] = await Promise.all([
    supabase.from('members').select('*').eq('is_removed', false),
    supabase
      .from('memberships')
      .select('*')
      .order('end_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('payments')
      .select('amount')
      .eq('date', today)
      .eq('cancelled', false),
    supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  throwIfError(membersRes.error, 'Could not load members.')
  throwIfError(membershipsRes.error, 'Could not load memberships.')
  throwIfError(todayPaymentsRes.error, 'Could not load today collections.')
  throwIfError(latestPaymentsRes.error, 'Could not load latest payments.')

  const latestByMember = indexLatestMemberships((membershipsRes.data ?? []) as DbMembershipRow[])
  const activeMembers = ((membersRes.data ?? []) as DbMemberRow[])
    .map(mapMember)
    .map((m) => toMemberSummary(m, latestByMember.get(m.id) ?? null, today))

  const activeMembersCount = activeMembers.filter(
    (m) => m.status === 'active' || m.status === 'expiring'
  ).length

  const expiringSoon = activeMembers
    .filter((m) => m.status === 'expiring' && m.daysLeft !== null && m.daysLeft >= 0 && m.daysLeft <= 7)
    .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999))

  const justExpired = activeMembers
    .filter(
      (m) =>
        m.status === 'expired' &&
        m.daysLeft !== null &&
        m.daysLeft >= -7 &&
        m.daysLeft <= -1
    )
    .sort((a, b) => (b.daysLeft ?? -999) - (a.daysLeft ?? -999))

  const joinedThisMonthCount = activeMembers.filter(
    (m) => getYearMonth(m.joinedAt) === currentYM
  ).length

  const collectedTodayAmount = ((todayPaymentsRes.data ?? []) as Array<{ amount: number }>).reduce(
    (sum, row) => sum + row.amount,
    0
  )

  const latestPayments = ((latestPaymentsRes.data ?? []) as DbPaymentRow[]).map((row) =>
    mapPayment(row)
  )

  return {
    activeMembersCount,
    expiringThisWeekCount: expiringSoon.length,
    joinedThisMonthCount,
    collectedTodayAmount,
    expiringSoon,
    justExpired,
    latestPayments,
  }
}

export async function listMembers(params: ListMembersParams = {}): Promise<ListMembersResult> {
  const today = getTodayIST()
  const {
    search = '',
    filter = 'all',
    planId = 'all',
    sortBy = 'name',
    sortDir = 'asc',
    page = 1,
    pageSize = 25,
  } = params

  // Run 30-day removed & 7-day expired purges (no-ops if migrations aren't applied yet)
  await runMaintenancePurges()

  const [membersRes, membershipsRes] = await Promise.all([
    supabase.from('members').select('*'),
    supabase
      .from('memberships')
      .select('*')
      .order('end_date', { ascending: false })
      .order('created_at', { ascending: false }),
  ])

  throwIfError(membersRes.error, 'Could not load members.')
  throwIfError(membershipsRes.error, 'Could not load memberships.')

  const latestByMember = indexLatestMemberships((membershipsRes.data ?? []) as DbMembershipRow[])
  const allSummaries = ((membersRes.data ?? []) as DbMemberRow[])
    .map(mapMember)
    .map((m) => toMemberSummary(m, latestByMember.get(m.id) ?? null, today))

  const query = search.trim().toLowerCase()
  const queryDigits = extractPhoneDigits(search)

  const matchesSearch = (m: MemberSummary) => {
    if (!query) return true
    const nameMatch = m.name.toLowerCase().includes(query)
    const emailMatch = m.email.toLowerCase().includes(query)
    const phoneMatch =
      m.phone.toLowerCase().includes(query) ||
      (queryDigits.length >= 2 && extractPhoneDigits(m.phone).includes(queryDigits))
    return nameMatch || emailMatch || phoneMatch
  }

  const matchesPlan = (m: MemberSummary) =>
    planId && planId !== 'all' ? m.planId === planId : true

  const activeList = allSummaries.filter((m) => !m.isRemoved && matchesSearch(m) && matchesPlan(m))
  const removedList = allSummaries.filter((m) => m.isRemoved && matchesSearch(m) && matchesPlan(m))

  const counts = {
    all: activeList.length,
    expiring: activeList.filter((m) => m.status === 'expiring').length,
    expired: activeList.filter((m) => m.status === 'expired').length,
    removed: removedList.length,
  }

  const statusFiltered =
    filter === 'removed'
      ? removedList
      : activeList.filter((m) => {
          if (filter === 'expiring') return m.status === 'expiring'
          if (filter === 'expired') return m.status === 'expired'
          return true
        })

  const sorted = [...statusFiltered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1
    if (sortBy === 'endDate') {
      const aDate = a.endDate ?? '9999-12-31'
      const bDate = b.endDate ?? '9999-12-31'
      return aDate.localeCompare(bDate) * dir
    }
    return a.name.localeCompare(b.name) * dir
  })

  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const startIdx = (safePage - 1) * pageSize
  const items = sorted.slice(startIdx, startIdx + pageSize)

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    counts,
  }
}

export async function searchMembers(query: string): Promise<MemberSummary[]> {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return []
  const today = getTodayIST()
  const digits = extractPhoneDigits(trimmed)

  const [membersRes, membershipsRes] = await Promise.all([
    supabase.from('members').select('*').eq('is_removed', false),
    supabase
      .from('memberships')
      .select('*')
      .order('end_date', { ascending: false })
      .order('created_at', { ascending: false }),
  ])

  throwIfError(membersRes.error, 'Could not search members.')
  throwIfError(membershipsRes.error, 'Could not search memberships.')

  const latestByMember = indexLatestMemberships((membershipsRes.data ?? []) as DbMembershipRow[])

  return ((membersRes.data ?? []) as DbMemberRow[])
    .map(mapMember)
    .map((m) => toMemberSummary(m, latestByMember.get(m.id) ?? null, today))
    .filter((m) => {
      const nameHit = m.name.toLowerCase().includes(trimmed)
      const phoneHit =
        m.phone.toLowerCase().includes(trimmed) ||
        (digits.length >= 2 && extractPhoneDigits(m.phone).includes(digits))
      return nameHit || phoneHit
    })
    .slice(0, 8)
}

export async function getMember(memberId: string): Promise<MemberDetail> {
  const today = getTodayIST()

  const [memberRes, membershipsRes, adjustmentsRes, paymentsRes, notesRes] = await Promise.all([
    supabase.from('members').select('*').eq('id', memberId).single(),
    supabase
      .from('memberships')
      .select('*')
      .eq('member_id', memberId)
      .order('end_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('adjustments')
      .select('*')
      .eq('member_id', memberId)
      .order('created_at', { ascending: false }),
    supabase
      .from('payments')
      .select('*')
      .eq('member_id', memberId)
      .order('created_at', { ascending: false }),
    supabase
      .from('member_notes')
      .select('*')
      .eq('member_id', memberId)
      .order('created_at', { ascending: false }),
  ])

  throwIfError(memberRes.error, 'Could not find that member.')
  throwIfError(membershipsRes.error, 'Could not load memberships.')
  throwIfError(adjustmentsRes.error, 'Could not load adjustments.')
  throwIfError(paymentsRes.error, 'Could not load payments.')
  throwIfError(notesRes.error, 'Could not load member notes.')

  const member = mapMember(memberRes.data as DbMemberRow)
  const memberships = ((membershipsRes.data ?? []) as DbMembershipRow[]).map(mapMembership)
  const adjustments = ((adjustmentsRes.data ?? []) as DbAdjustmentRow[]).map(mapAdjustment)
  const payments = ((paymentsRes.data ?? []) as DbPaymentRow[]).map((row) =>
    mapPayment(row, member.isRemoved)
  )
  const notes = ((notesRes.data ?? []) as DbMemberNoteRow[]).map(mapNote)

  return {
    member: toMemberSummary(member, memberships[0] ?? null, today),
    memberships,
    adjustments,
    payments,
    notes,
  }
}

export async function addMember(
  input: AddMemberInput,
  staffName: string = 'Staff'
): Promise<AddMemberResult> {
  const today = getTodayIST()
  const formattedPhone = formatPhone(input.phone)
  const cleanEmail = input.email.trim().toLowerCase()
  const newDigits = extractPhoneDigits(formattedPhone)

  const existingPhonesRes = await supabase
    .from('members')
    .select('id, name, phone')
    .eq('is_removed', false)

  throwIfError(existingPhonesRes.error, 'Could not verify existing members.')

  const duplicatePhone = (
    (existingPhonesRes.data ?? []) as Array<{ id: string; name: string; phone: string }>
  ).find((m) => extractPhoneDigits(m.phone) === newDigits)

  if (duplicatePhone) {
    throw new Error(`A member with this phone already exists (${duplicatePhone.name}).`)
  }

  const emergencyPhone = input.emergencyContactPhone?.trim()
    ? formatPhone(input.emergencyContactPhone)
    : null

  const insertRes = await supabase
    .from('members')
    .insert({
      name: input.name.trim(),
      phone: formattedPhone,
      email: cleanEmail,
      joined_at: today,
      emergency_contact_name: input.emergencyContactName?.trim() || null,
      emergency_contact_phone: emergencyPhone,
      is_paused: false,
      is_removed: false,
    })
    .select('*')
    .single()

  if (insertRes.error) {
    if (insertRes.error.code === '23505') {
      throw new Error('An active member with this email already exists.')
    }
    throw new Error(insertRes.error.message || 'Could not add member.')
  }

  const created = mapMember(insertRes.data as DbMemberRow)

  if (input.note?.trim()) {
    const noteRes = await supabase.from('member_notes').insert({
      member_id: created.id,
      text: input.note.trim(),
      author: staffName,
    })
    throwIfError(noteRes.error, 'Member created, but could not save the initial note.')
  }

  return {
    member: toMemberSummary(created, null, today),
  }
}

export async function updateMember(
  memberId: string,
  updates: Partial<
    Pick<Member, 'name' | 'phone' | 'email' | 'emergencyContactName' | 'emergencyContactPhone'>
  >
): Promise<MemberSummary> {
  const payload: Record<string, string | null> = {}

  if (updates.name !== undefined) payload.name = updates.name.trim()
  if (updates.phone !== undefined) payload.phone = formatPhone(updates.phone)
  if (updates.email !== undefined) payload.email = updates.email.trim().toLowerCase()
  if (updates.emergencyContactName !== undefined) {
    payload.emergency_contact_name = updates.emergencyContactName.trim() || null
  }
  if (updates.emergencyContactPhone !== undefined) {
    payload.emergency_contact_phone = updates.emergencyContactPhone.trim()
      ? formatPhone(updates.emergencyContactPhone)
      : null
  }

  const res = await supabase
    .from('members')
    .update(payload)
    .eq('id', memberId)
    .select('*')
    .single()

  if (res.error) {
    if (res.error.code === '23505') {
      throw new Error('Another active member already uses this email.')
    }
    throw new Error(res.error.message || 'Could not update member.')
  }

  return fetchMemberSummaryById(memberId)
}

export async function renewMembership(
  input: RenewMembershipInput
): Promise<RenewMembershipResult> {
  const { data, error } = await supabase.rpc('rpc_renew_membership', {
    p_member_id: input.memberId,
    p_plan_id: input.planId,
    p_start_date: input.startDate,
    p_amount: Math.round(input.amount),
    p_method: input.method,
    p_note: input.note?.trim() || null,
  })

  throwIfError(error, 'Could not renew membership.')

  const payload = data as {
    membership: DbMembershipRow
    payment: DbPaymentRow | null
  }

  const member = await fetchMemberSummaryById(input.memberId)

  return {
    member,
    membership: mapMembership(payload.membership),
    payment: payload.payment ? mapPayment(payload.payment, member.isRemoved) : null,
  }
}

export async function addDays(
  input: AddDaysInput
): Promise<{ member: MemberSummary; adjustment: Adjustment }> {
  const { data, error } = await supabase.rpc('rpc_add_days', {
    p_member_id: input.memberId,
    p_days: input.days,
    p_reason: input.reason.trim(),
  })

  throwIfError(error, 'Could not update plan end date.')

  const member = await fetchMemberSummaryById(input.memberId)
  return {
    member,
    adjustment: mapAdjustment(data as DbAdjustmentRow),
  }
}

export async function undoAdjustment(adjustmentId: string): Promise<void> {
  const { error } = await supabase.rpc('rpc_undo_adjustment', {
    p_adjustment_id: adjustmentId,
  })
  throwIfError(error, 'Could not undo day adjustment.')
}

export async function bulkAddDays(
  memberIds: string[],
  days: number,
  reason: string
): Promise<{ updatedCount: number; skippedNames: string[]; adjustmentIds: string[] }> {
  const cleanReason = reason.trim()
  if (!cleanReason) {
    throw new Error('Please add a short reason.')
  }

  const membersRes = await supabase
    .from('members')
    .select('id, name')
    .in('id', memberIds)

  const nameById = new Map<string, string>(
    ((membersRes.data ?? []) as Array<{ id: string; name: string }>).map((m) => [m.id, m.name])
  )

  let updatedCount = 0
  const skippedNames: string[] = []
  const adjustmentIds: string[] = []

  for (const id of memberIds) {
    const { data, error } = await supabase.rpc('rpc_add_days', {
      p_member_id: id,
      p_days: days,
      p_reason: cleanReason,
    })
    if (error || !data) {
      skippedNames.push(nameById.get(id) ?? 'Member')
      continue
    }
    adjustmentIds.push((data as DbAdjustmentRow).id)
    updatedCount += 1
  }

  return { updatedCount, skippedNames, adjustmentIds }
}

export async function recordPayment(input: RecordPaymentInput): Promise<Payment> {
  const { data, error } = await supabase.rpc('rpc_record_payment', {
    p_member_id: input.memberId,
    p_amount: Math.round(input.amount),
    p_method: input.method,
    p_membership_id: input.membershipId ?? null,
    p_note: input.note?.trim() || null,
  })

  throwIfError(error, 'Could not record payment.')
  return mapPayment(data as DbPaymentRow)
}

export async function setMemberPaused(memberId: string, paused: boolean): Promise<MemberSummary> {
  const res = await supabase
    .from('members')
    .update({ is_paused: paused })
    .eq('id', memberId)
    .select('id')
    .single()

  throwIfError(res.error, 'Could not update pause state.')
  return fetchMemberSummaryById(memberId)
}

export async function removeMember(memberId: string, staffName: string): Promise<void> {
  const res = await supabase
    .from('members')
    .update({
      is_removed: true,
      removed_at: new Date().toISOString(),
      removed_by: staffName,
    })
    .eq('id', memberId)

  throwIfError(res.error, 'Could not remove member.')
}

export async function restoreMember(memberId: string): Promise<MemberSummary> {
  const res = await supabase
    .from('members')
    .update({
      is_removed: false,
      removed_at: null,
      removed_by: null,
    })
    .eq('id', memberId)
    .select('id')
    .single()

  if (res.error) {
    if (res.error.code === '23505') {
      throw new Error('Cannot restore: an active member already uses this email.')
    }
    throw new Error(res.error.message || 'Could not restore member.')
  }

  return fetchMemberSummaryById(memberId)
}

export async function addMemberNote(
  memberId: string,
  text: string,
  author: string
): Promise<MemberNote> {
  const clean = text.trim()
  if (!clean) {
    throw new Error('Write a note before saving.')
  }

  const res = await supabase
    .from('member_notes')
    .insert({
      member_id: memberId,
      text: clean,
      author,
    })
    .select('*')
    .single()

  throwIfError(res.error, 'Could not save note.')
  return mapNote(res.data as DbMemberNoteRow)
}

export async function listPayments(params: ListPaymentsParams = {}): Promise<ListPaymentsResult> {
  const { startDate, endDate, method = 'all' } = params

  let query = supabase
    .from('payments')
    .select('*')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })

  if (startDate) query = query.gte('date', startDate)
  if (endDate) query = query.lte('date', endDate)
  if (method !== 'all') query = query.eq('method', method)

  const recentMonths = getRecentMonthsIST(6)
  const oldestMonthStart = recentMonths[0]?.start ?? getTodayIST()

  const [paymentsRes, membersRes, chartPaymentsRes] = await Promise.all([
    query,
    supabase.from('members').select('id, is_removed'),
    supabase
      .from('payments')
      .select('amount, date')
      .eq('cancelled', false)
      .gte('date', oldestMonthStart),
  ])

  throwIfError(paymentsRes.error, 'Could not load payments.')
  throwIfError(membersRes.error, 'Could not check member status.')
  throwIfError(chartPaymentsRes.error, 'Could not load monthly revenue chart.')

  const removedSet = new Set<string>(
    ((membersRes.data ?? []) as Array<{ id: string; is_removed: boolean }>)
      .filter((m) => m.is_removed)
      .map((m) => m.id)
  )

  const items = ((paymentsRes.data ?? []) as DbPaymentRow[]).map((row) =>
    mapPayment(row, Boolean(row.member_id && removedSet.has(row.member_id)))
  )

  const totalAmount = items
    .filter((p) => !p.cancelled)
    .reduce((sum, p) => sum + p.amount, 0)

  const chartRows = (chartPaymentsRes.data ?? []) as Array<{ amount: number; date: string }>
  const monthlyChart = recentMonths.map((bucket) => {
    const total = chartRows
      .filter((r) => getYearMonth(r.date) === bucket.ym)
      .reduce((sum, r) => sum + r.amount, 0)
    return {
      ...bucket,
      total,
    }
  })

  return {
    items,
    totalAmount,
    monthlyChart,
  }
}

export async function cancelPayment(paymentId: string, reason: string): Promise<Payment> {
  const { data, error } = await supabase.rpc('rpc_cancel_payment', {
    p_payment_id: paymentId,
    p_reason: reason.trim(),
  })

  throwIfError(error, 'Could not cancel payment.')
  return mapPayment(data as DbPaymentRow)
}

export async function listPlans(activeOnly: boolean = false): Promise<Plan[]> {
  let query = supabase
    .from('plans')
    .select('*')
    .order('price', { ascending: true })

  if (activeOnly) {
    query = query.eq('active', true)
  }

  const res = await query
  throwIfError(res.error, 'Could not load plans.')
  return ((res.data ?? []) as DbPlanRow[]).map(mapPlan)
}

export async function savePlan(input: SavePlanInput): Promise<Plan> {
  const cleanFeatures = input.features.map((f) => f.trim()).filter(Boolean)
  const payload = {
    name: input.name.trim(),
    price: Math.round(input.price),
    duration_days: Math.round(input.durationDays),
    period_label: input.periodLabel.trim() || `/ ${input.durationDays} days`,
    features: cleanFeatures,
    active: input.active,
  }

  const res = input.id
    ? await supabase.from('plans').update(payload).eq('id', input.id).select('*').single()
    : await supabase.from('plans').insert(payload).select('*').single()

  if (res.error) {
    if (res.error.code === '23505') {
      throw new Error('A plan with this name already exists.')
    }
    throw new Error(res.error.message || 'Could not save plan.')
  }

  return mapPlan(res.data as DbPlanRow)
}

export async function deletePlan(planId: string): Promise<void> {
  const res = await supabase
    .from('plans')
    .delete()
    .eq('id', planId)

  if (res.error) {
    if (res.error.code === '23503') {
      throw new Error(
        'Run admin/supabase/003_allow_plan_delete.sql in Supabase SQL Editor first to allow deleting plans linked to past memberships, or set it Inactive.'
      )
    }
    throw new Error(res.error.message || 'Could not delete plan.')
  }
}

export async function listStaff(): Promise<StaffUser[]> {
  const res = await supabase
    .from('staff_users')
    .select('*')
    .order('created_at', { ascending: true })

  throwIfError(res.error, 'Could not load staff list.')
  return ((res.data ?? []) as DbStaffRow[]).map(mapStaff)
}

async function invokeManageStaff<TResponse>(
  payload: Record<string, unknown>
): Promise<TResponse> {
  const { data, error } = await supabase.functions.invoke('manage-staff', {
    body: payload,
  })

  if (error) {
    const errObj = error as { name?: string; message?: string; context?: unknown }
    if (errObj.context instanceof Response) {
      try {
        const parsed = (await errObj.context.json()) as { error?: string }
        if (parsed?.error) {
          throw new Error(parsed.error)
        }
      } catch (parseErr) {
        if (parseErr instanceof Error && parseErr.name !== 'SyntaxError') {
          throw parseErr
        }
      }
    }
    if (errObj.name === 'FunctionsFetchError') {
      throw new Error(
        'The manage-staff Supabase Edge Function is not deployed yet. Deploy admin/supabase/functions/manage-staff to enable staff management.'
      )
    }
    throw new Error(errObj.message || 'Staff management request failed.')
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Unexpected response from manage-staff.')
  }

  if ('error' in data && typeof (data as { error?: unknown }).error === 'string') {
    throw new Error((data as { error: string }).error)
  }

  return data as TResponse
}

export async function addStaff(input: AddStaffInput): Promise<{
  staff: StaffUser
  temporaryPassword: string
}> {
  const res = await invokeManageStaff<{
    staff: DbStaffRow
    temporaryPassword: string
  }>({
    action: 'add',
    name: input.name,
    phone: input.phone,
    email: input.email,
    password: input.password?.trim() || undefined,
  })

  return {
    staff: mapStaff(res.staff),
    temporaryPassword: res.temporaryPassword,
  }
}

export async function setStaffPassword(input: SetStaffPasswordInput): Promise<{
  staffName: string
  temporaryPassword: string
}> {
  return invokeManageStaff<{
    staffName: string
    temporaryPassword: string
  }>({
    action: 'set_password',
    staffId: input.staffId,
    password: input.password?.trim() || undefined,
  })
}

export async function toggleStaffAccess(staffId: string): Promise<StaffUser> {
  try {
    const res = await invokeManageStaff<{ staff: DbStaffRow }>({
      action: 'toggle_access',
      staffId,
    })
    return mapStaff(res.staff)
  } catch (err) {
    // Fallback to direct RLS update only if the Edge Function hasn't been deployed yet
    const isNotDeployed =
      err instanceof Error && err.message.includes('not deployed yet')
    if (!isNotDeployed) {
      throw err
    }
  }

  const currentRes = await supabase
    .from('staff_users')
    .select('*')
    .eq('id', staffId)
    .single()

  throwIfError(currentRes.error, 'Staff account not found.')
  const current = currentRes.data as DbStaffRow

  if (current.role === 'owner') {
    throw new Error('Cannot turn off access for the gym owner.')
  }

  const updateRes = await supabase
    .from('staff_users')
    .update({ active: !current.active })
    .eq('id', staffId)
    .select('*')
    .single()

  throwIfError(updateRes.error, 'Could not update staff access.')
  return mapStaff(updateRes.data as DbStaffRow)
}

export async function removeStaff(staffId: string): Promise<StaffUser> {
  const res = await invokeManageStaff<{ removedStaff: DbStaffRow }>({
    action: 'remove',
    staffId,
  })
  return mapStaff(res.removedStaff)
}

export async function getSettings(): Promise<GymSettings> {
  const res = await supabase
    .from('gym_settings')
    .select('*')
    .eq('id', 1)
    .single()

  throwIfError(res.error, 'Could not load gym settings.')
  return mapSettings(res.data as DbGymSettingsRow)
}

export async function saveSettings(
  input: Pick<GymSettings, 'gymName' | 'phone' | 'address'>
): Promise<GymSettings> {
  const res = await supabase
    .from('gym_settings')
    .update({
      gym_name: input.gymName.trim(),
      phone: formatPhone(input.phone),
      address: input.address.trim(),
    })
    .eq('id', 1)
    .select('*')
    .single()

  throwIfError(res.error, 'Could not save gym settings.')
  return mapSettings(res.data as DbGymSettingsRow)
}
