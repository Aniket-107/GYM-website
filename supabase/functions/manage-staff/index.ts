/* global Deno */
import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface StaffRow {
  id: string
  name: string
  email: string
  phone: string
  role: 'owner' | 'staff'
  active: boolean
  last_active: string
}

type ManageStaffPayload =
  | {
      action: 'add'
      name: string
      phone: string
      email: string
      password?: string
    }
  | {
      action: 'toggle_access'
      staffId: string
      active?: boolean
    }
  | {
      action: 'set_password'
      staffId: string
      password?: string
    }
  | {
      action: 'remove'
      staffId: string
    }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const PASSWORD_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function generateTempPassword(): string {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  const chars = Array.from(bytes, (b) => PASSWORD_ALPHABET[b % PASSWORD_ALPHABET.length])
  return `DPG-${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}`
}

function formatPhone(raw: string): string {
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

function validatePassword(raw: string | undefined): string {
  const trimmed = raw?.trim() ?? ''
  if (!trimmed) {
    return generateTempPassword()
  }
  if (trimmed.length < 8) {
    throw new Error('Password must be at least 8 characters.')
  }
  if (trimmed.length > 72) {
    throw new Error('Password must be 72 characters or fewer.')
  }
  return trimmed
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return jsonResponse({ error: 'Server environment is missing Supabase configuration.' }, 500)
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Missing authorization token.' }, 401)
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: authHeader } },
  })

  const {
    data: { user: caller },
    error: callerError,
  } = await userClient.auth.getUser()

  if (callerError || !caller) {
    return jsonResponse({ error: 'Invalid or expired session. Please sign in again.' }, 401)
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { data: callerStaff, error: callerStaffError } = await adminClient
    .from('staff_users')
    .select('id, role, active')
    .eq('id', caller.id)
    .maybeSingle()

  if (callerStaffError) {
    return jsonResponse({ error: 'Could not verify owner permissions.' }, 500)
  }

  if (!callerStaff || !callerStaff.active || callerStaff.role !== 'owner') {
    return jsonResponse({ error: 'Only the active gym owner can manage staff accounts.' }, 403)
  }

  let payload: ManageStaffPayload
  try {
    payload = (await req.json()) as ManageStaffPayload
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400)
  }

  if (!payload || typeof payload !== 'object' || !('action' in payload)) {
    return jsonResponse({ error: 'Missing staff action.' }, 400)
  }

  try {
    if (payload.action === 'add') {
      const cleanName = typeof payload.name === 'string' ? payload.name.trim() : ''
      const cleanEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : ''
      const cleanPhone = typeof payload.phone === 'string' ? formatPhone(payload.phone) : ''
      const phoneDigits = cleanPhone.replace(/\D/g, '')

      if (cleanName.length < 2) {
        return jsonResponse({ error: 'Enter full name (at least 2 letters).' }, 400)
      }
      if (!EMAIL_RE.test(cleanEmail)) {
        return jsonResponse({ error: 'Enter a valid email address.' }, 400)
      }
      if (phoneDigits.length < 7) {
        return jsonResponse({ error: 'Enter a valid phone number.' }, 400)
      }

      const chosenPassword = validatePassword(payload.password)

      const { data: existingStaff } = await adminClient
        .from('staff_users')
        .select('id')
        .ilike('email', cleanEmail)
        .maybeSingle()

      if (existingStaff) {
        return jsonResponse({ error: 'A staff account with this email already exists.' }, 409)
      }

      const { data: authCreated, error: authCreateError } = await adminClient.auth.admin.createUser({
        email: cleanEmail,
        password: chosenPassword,
        email_confirm: true,
        user_metadata: {
          name: cleanName,
          role: 'staff',
        },
      })

      if (authCreateError || !authCreated.user) {
        const msg = authCreateError?.message ?? 'Could not create Auth login.'
        const status = /already/i.test(msg) ? 409 : 400
        return jsonResponse({ error: msg }, status)
      }

      const createdUserId = authCreated.user.id

      const { data: insertedStaff, error: insertError } = await adminClient
        .from('staff_users')
        .insert({
          id: createdUserId,
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          role: 'staff',
          active: true,
        })
        .select('*')
        .single()

      if (insertError || !insertedStaff) {
        await adminClient.auth.admin.deleteUser(createdUserId)
        return jsonResponse(
          { error: insertError?.message ?? 'Could not save staff record.' },
          400
        )
      }

      return jsonResponse({
        staff: insertedStaff as StaffRow,
        temporaryPassword: chosenPassword,
      })
    }

    const staffId = typeof payload.staffId === 'string' ? payload.staffId.trim() : ''
    if (!UUID_RE.test(staffId)) {
      return jsonResponse({ error: 'Invalid staff ID.' }, 400)
    }

    if (staffId === caller.id) {
      return jsonResponse({ error: 'You cannot modify your own owner account here.' }, 403)
    }

    const { data: targetRow, error: targetError } = await adminClient
      .from('staff_users')
      .select('*')
      .eq('id', staffId)
      .maybeSingle()

    if (targetError) {
      return jsonResponse({ error: 'Could not find that staff account.' }, 500)
    }

    if (!targetRow) {
      return jsonResponse({ error: 'Staff account not found.' }, 404)
    }

    const target = targetRow as StaffRow
    if (target.role !== 'staff') {
      return jsonResponse({ error: 'Only staff accounts can be modified here.' }, 403)
    }

    if (payload.action === 'toggle_access') {
      const nextActive = typeof payload.active === 'boolean' ? payload.active : !target.active

      const { data: updatedStaff, error: updateError } = await adminClient
        .from('staff_users')
        .update({ active: nextActive })
        .eq('id', staffId)
        .eq('role', 'staff')
        .select('*')
        .single()

      if (updateError || !updatedStaff) {
        return jsonResponse(
          { error: updateError?.message ?? 'Could not update staff access.' },
          400
        )
      }

      const { error: banError } = await adminClient.auth.admin.updateUserById(staffId, {
        ban_duration: nextActive ? 'none' : '876000h',
      })

      if (banError) {
        return jsonResponse({ error: `Access updated in database, but Auth update failed: ${banError.message}` }, 500)
      }

      return jsonResponse({ staff: updatedStaff as StaffRow })
    }

    if (payload.action === 'set_password') {
      const nextPassword = validatePassword(payload.password)

      const { error: pwError } = await adminClient.auth.admin.updateUserById(staffId, {
        password: nextPassword,
      })

      if (pwError) {
        return jsonResponse({ error: pwError.message }, 400)
      }

      return jsonResponse({
        staffName: target.name,
        temporaryPassword: nextPassword,
      })
    }

    if (payload.action === 'remove') {
      const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(staffId)

      if (deleteAuthError) {
        return jsonResponse({ error: deleteAuthError.message }, 400)
      }

      await adminClient
        .from('staff_users')
        .delete()
        .eq('id', staffId)
        .eq('role', 'staff')

      return jsonResponse({ removedStaff: target })
    }

    return jsonResponse({ error: 'Unsupported staff action.' }, 400)
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Unexpected server error.' },
      400
    )
  }
})
