import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// Best-effort in-memory per-isolate rate limits
const WINDOW_MS = 15 * 60 * 1000
const MAX_EMAIL_PER_WINDOW = 10
const MAX_IP_PER_WINDOW = 30

const emailWindowHits = new Map<string, number[]>()
const ipWindowHits = new Map<string, number[]>()

function pruneHits(map: Map<string, number[]>, key: string, now: number): number[] {
  const recent = (map.get(key) ?? []).filter((ts) => now - ts < WINDOW_MS)
  if (recent.length === 0) {
    map.delete(key)
  } else {
    map.set(key, recent)
  }
  return recent
}

function checkRateLimit(
  email: string,
  clientIp: string,
): { allowed: true } | { allowed: false; retryAfterSec: number } {
  const now = Date.now()

  const emailHits = pruneHits(emailWindowHits, email, now)
  if (emailHits.length >= MAX_EMAIL_PER_WINDOW) {
    const oldest = emailHits[0] ?? now
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000)),
    }
  }

  const ipHits = pruneHits(ipWindowHits, clientIp, now)
  if (ipHits.length >= MAX_IP_PER_WINDOW) {
    const oldest = ipHits[0] ?? now
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000)),
    }
  }

  emailWindowHits.set(email, [...emailHits, now])
  ipWindowHits.set(clientIp, [...ipHits, now])
  return { allowed: true }
}

function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get('x-forwarded-for') ?? ''
  return (
    req.headers.get('cf-connecting-ip') ||
    forwardedFor.split(',')[0]?.trim() ||
    'unknown'
  )
}

interface MemberCandidate {
  id: string
  name: string
  email: string
  auth_user_id: string | null
  is_paused: boolean
  is_removed: boolean
}

interface MembershipRow {
  id: string
  member_id: string
  start_date: string
  end_date: string
}

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders: Record<string, string> = {},
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
  })
}

function getTodayDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function isValidDatePrefix(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
}

function isMembershipActive(startDate: string, endDate: string): boolean {
  const today = getTodayDateString()
  const startPrefix = startDate.slice(0, 10)
  const endPrefix = endDate.slice(0, 10)

  if (!isValidDatePrefix(startPrefix) || !isValidDatePrefix(endPrefix)) {
    return false
  }
  if (startPrefix > endPrefix) {
    return false
  }
  return startPrefix <= today && endPrefix >= today
}

function validateEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&')
}

function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters long.'
  if (!/[A-Z]/.test(password)) return 'Password must include at least one uppercase letter.'
  if (!/[a-z]/.test(password)) return 'Password must include at least one lowercase letter.'
  if (!/[0-9]/.test(password)) return 'Password must include at least one number.'
  return null
}

async function findUniqueNonRemovedMemberByEmail(
  supabaseAdmin: ReturnType<typeof createClient>,
  normalizedEmail: string,
): Promise<
  | { ok: true; member: MemberCandidate }
  | { ok: false; status: number; error: string }
> {
  const escapedPattern = escapeLikePattern(normalizedEmail)

  const { data: rows, error } = await supabaseAdmin
    .from('members')
    .select('id, name, email, auth_user_id, is_paused, is_removed')
    .ilike('email', escapedPattern)
    .returns<MemberCandidate[]>()

  if (error) {
    return {
      ok: false,
      status: 500,
      error: 'Unable to check member eligibility at this time.',
    }
  }

  const exactMatches = (rows ?? []).filter(
    (row) => row.email?.trim().toLowerCase() === normalizedEmail,
  )

  const nonRemovedMatches = exactMatches.filter((row) => !row.is_removed)

  if (nonRemovedMatches.length === 0) {
    return {
      ok: false,
      status: 404,
      error: 'No active member record was found for this email address.',
    }
  }

  if (nonRemovedMatches.length > 1) {
    return {
      ok: false,
      status: 409,
      error:
        'Multiple member records match this email address. Please contact Diamond Pro Gym support to resolve the duplicate record.',
    }
  }

  const member = nonRemovedMatches[0]

  if (member.is_paused) {
    return {
      ok: false,
      status: 403,
      error: 'This membership is currently paused. Please contact the gym front desk.',
    }
  }

  return { ok: true, member }
}

async function hasActiveMembership(
  supabaseAdmin: ReturnType<typeof createClient>,
  memberId: string,
): Promise<{ ok: true; active: boolean } | { ok: false; status: number; error: string }> {
  const { data: memberships, error } = await supabaseAdmin
    .from('memberships')
    .select('id, member_id, start_date, end_date')
    .eq('member_id', memberId)
    .order('end_date', { ascending: false })
    .returns<MembershipRow[]>()

  if (error) {
    return {
      ok: false,
      status: 500,
      error: 'Unable to verify membership dates.',
    }
  }

  const active = (memberships ?? []).some((row) =>
    isMembershipActive(row.start_date, row.end_date),
  )

  return { ok: true, active }
}

async function isStaffAccount(
  supabaseAdmin: ReturnType<typeof createClient>,
  options: { email?: string; userId?: string | null },
): Promise<boolean> {
  if (options.userId) {
    const { data } = await supabaseAdmin
      .from('staff_users')
      .select('id')
      .eq('id', options.userId)
      .maybeSingle()
    if (data) return true
  }

  if (options.email) {
    const { data } = await supabaseAdmin
      .from('staff_users')
      .select('id')
      .ilike('email', escapeLikePattern(options.email))
      .maybeSingle()
    if (data) return true
  }

  return false
}

async function findExistingAuthUserByEmail(
  supabaseAdmin: ReturnType<typeof createClient>,
  normalizedEmail: string,
) {
  let page = 1
  const perPage = 200

  while (page <= 10) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage })
    if (error || !data?.users) return null

    const found = data.users.find(
      (u) => u.email?.trim().toLowerCase() === normalizedEmail,
    )
    if (found) return found

    if (data.users.length < perPage) break
    page += 1
  }

  return null
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return jsonResponse({ error: 'Server authentication environment is not configured.' }, 500)
  }

  const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  let payload: Record<string, unknown>
  try {
    payload = (await req.json()) as Record<string, unknown>
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400)
  }

  const step = typeof payload.step === 'string' ? payload.step : ''
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : ''

  if (!email || !validateEmailFormat(email)) {
    return jsonResponse({ error: 'Please enter a valid registered email address.' }, 400)
  }

  const rateCheck = checkRateLimit(email, getClientIp(req))
  if (!rateCheck.allowed) {
    return jsonResponse(
      {
        error: `Too many requests. Please wait ${rateCheck.retryAfterSec} seconds before trying again.`,
      },
      429,
      { 'Retry-After': String(rateCheck.retryAfterSec) },
    )
  }

  // ACTIVATE STEP 1: Check database for an eligible, unactivated member with an active plan
  if (step === 'check-eligibility') {
    const memberLookup = await findUniqueNonRemovedMemberByEmail(supabaseAdmin, email)
    if (!memberLookup.ok) {
      return jsonResponse({ error: memberLookup.error }, memberLookup.status)
    }

    const { member } = memberLookup

    if (member.auth_user_id) {
      return jsonResponse(
        {
          error:
            'This membership account is already activated. Please log in or use Forgot Password.',
        },
        409,
      )
    }

    if (await isStaffAccount(supabaseAdmin, { email })) {
      return jsonResponse(
        { error: 'Staff accounts must sign in through the Admin portal.' },
        403,
      )
    }

    const membershipCheck = await hasActiveMembership(supabaseAdmin, member.id)
    if (!membershipCheck.ok) {
      return jsonResponse({ error: membershipCheck.error }, membershipCheck.status)
    }

    if (!membershipCheck.active) {
      return jsonResponse(
        {
          error:
            'An active, non-expired membership is required to activate your account. Please contact the gym front desk.',
        },
        403,
      )
    }

    return jsonResponse({
      success: true,
      email: member.email,
      message: `Membership verified for ${member.name}. Create a password below to activate your account.`,
    })
  }

  // ACTIVATE STEP 2: Create/link Auth user and set password directly
  if (step === 'complete-activation-direct') {
    const password = typeof payload.password === 'string' ? payload.password : ''
    const passwordError = validatePassword(password)
    if (passwordError) {
      return jsonResponse({ error: passwordError }, 400)
    }

    const memberLookup = await findUniqueNonRemovedMemberByEmail(supabaseAdmin, email)
    if (!memberLookup.ok) {
      return jsonResponse({ error: memberLookup.error }, memberLookup.status)
    }

    const { member } = memberLookup

    if (member.auth_user_id) {
      return jsonResponse(
        { error: 'This membership account has already been activated. Please log in.' },
        409,
      )
    }

    if (await isStaffAccount(supabaseAdmin, { email })) {
      return jsonResponse(
        { error: 'Staff accounts must sign in through the Admin portal.' },
        403,
      )
    }

    const membershipCheck = await hasActiveMembership(supabaseAdmin, member.id)
    if (!membershipCheck.ok) {
      return jsonResponse({ error: membershipCheck.error }, membershipCheck.status)
    }

    if (!membershipCheck.active) {
      return jsonResponse(
        { error: 'An active, non-expired membership is required to complete activation.' },
        403,
      )
    }

    let targetUserId = ''
    let createdNewAuthUser = false

    const { data: authCreated, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: member.email,
      password,
      email_confirm: true,
      user_metadata: {
        name: member.name,
        dpg_activated: true,
        dpg_member_id: member.id,
      },
    })

    if (!createError && authCreated.user) {
      targetUserId = authCreated.user.id
      createdNewAuthUser = true
    } else {
      // Reuse an existing unlinked Auth user if an earlier signInWithOtp test created one
      const existingAuthUser = await findExistingAuthUserByEmail(supabaseAdmin, email)
      if (!existingAuthUser) {
        return jsonResponse(
          { error: createError?.message ?? 'Could not create member login.' },
          400,
        )
      }

      if (await isStaffAccount(supabaseAdmin, { userId: existingAuthUser.id })) {
        return jsonResponse(
          { error: 'This email belongs to a staff account and cannot be activated here.' },
          403,
        )
      }

      const { data: existingLinks, error: existingLinkError } = await supabaseAdmin
        .from('members')
        .select('id')
        .eq('auth_user_id', existingAuthUser.id)
        .returns<{ id: string }[]>()

      if (existingLinkError) {
        return jsonResponse({ error: 'Unable to verify existing account links.' }, 500)
      }

      if ((existingLinks ?? []).length > 0) {
        return jsonResponse(
          { error: 'This account is already linked to another member record.' },
          409,
        )
      }

      const { error: updateExistingError } = await supabaseAdmin.auth.admin.updateUserById(
        existingAuthUser.id,
        {
          password,
          email_confirm: true,
          user_metadata: {
            ...(existingAuthUser.user_metadata ?? {}),
            name: member.name,
            dpg_activated: true,
            dpg_member_id: member.id,
          },
        },
      )

      if (updateExistingError) {
        return jsonResponse(
          { error: `Failed to set account password: ${updateExistingError.message}` },
          500,
        )
      }

      targetUserId = existingAuthUser.id
    }

    const { data: claimedRows, error: claimError } = await supabaseAdmin
      .from('members')
      .update({ auth_user_id: targetUserId })
      .eq('id', member.id)
      .eq('is_removed', false)
      .eq('is_paused', false)
      .is('auth_user_id', null)
      .select('id')
      .returns<{ id: string }[]>()

    if (claimError || !claimedRows || claimedRows.length !== 1) {
      if (createdNewAuthUser) {
        await supabaseAdmin.auth.admin.deleteUser(targetUserId)
      }
      if (claimError) {
        return jsonResponse(
          { error: `Failed to link member profile: ${claimError.message}` },
          500,
        )
      }
      return jsonResponse(
        { error: 'Account activation conflicted with another request. Please log in.' },
        409,
      )
    }

    return jsonResponse({
      success: true,
      message: 'Your member account is now activated.',
    })
  }

  // FORGOT PASSWORD STEP 1: Check database for an activated, non-removed member
  if (step === 'check-reset-eligibility') {
    const memberLookup = await findUniqueNonRemovedMemberByEmail(supabaseAdmin, email)
    if (!memberLookup.ok) {
      return jsonResponse({ error: memberLookup.error }, memberLookup.status)
    }

    const { member } = memberLookup

    if (!member.auth_user_id) {
      return jsonResponse(
        {
          error:
            'This account has not been activated yet. Please use Activate Account first.',
        },
        400,
      )
    }

    if (await isStaffAccount(supabaseAdmin, { email, userId: member.auth_user_id })) {
      return jsonResponse(
        { error: 'Staff accounts must reset passwords through the Admin portal.' },
        403,
      )
    }

    return jsonResponse({
      success: true,
      email: member.email,
      message: `Account found for ${member.name}. Enter your new password below.`,
    })
  }

  // FORGOT PASSWORD STEP 2: Update password directly for the verified member
  if (step === 'reset-password-direct') {
    const password = typeof payload.password === 'string' ? payload.password : ''
    const passwordError = validatePassword(password)
    if (passwordError) {
      return jsonResponse({ error: passwordError }, 400)
    }

    const memberLookup = await findUniqueNonRemovedMemberByEmail(supabaseAdmin, email)
    if (!memberLookup.ok) {
      return jsonResponse({ error: memberLookup.error }, memberLookup.status)
    }

    const { member } = memberLookup

    if (!member.auth_user_id) {
      return jsonResponse(
        { error: 'This account has not been activated yet. Please activate it first.' },
        400,
      )
    }

    if (await isStaffAccount(supabaseAdmin, { email, userId: member.auth_user_id })) {
      return jsonResponse(
        { error: 'Staff accounts must reset passwords through the Admin portal.' },
        403,
      )
    }

    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      member.auth_user_id,
      {
        password,
        email_confirm: true,
      },
    )

    if (updateError) {
      return jsonResponse(
        { error: `Failed to update password: ${updateError.message}` },
        500,
      )
    }

    return jsonResponse({
      success: true,
      message: 'Your password has been updated successfully.',
    })
  }

  return jsonResponse({ error: 'Unsupported action step.' }, 400)
})
