import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { StaffRole } from '../data/types'
import { supabase } from '../lib/supabase'
import { AuthContext, type DeskUser } from './authContextDef'

const STAFF_ONLY_MESSAGE = 'This area is for gym staff only'

async function resolveDeskUser(userId: string): Promise<DeskUser | null> {
  const { data: staffRow, error: staffError } = await supabase
    .from('staff_users')
    .select('id, name, email, phone, role, active')
    .eq('id', userId)
    .eq('active', true)
    .maybeSingle()

  if (staffError) {
    throw new Error(`Could not verify staff access: ${staffError.message}`)
  }

  if (!staffRow) {
    return null
  }

  return {
    id: staffRow.id as string,
    name: staffRow.name as string,
    email: staffRow.email as string,
    phone: staffRow.phone as string,
    role: staffRow.role as StaffRole,
    active: Boolean(staffRow.active),
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [deskUser, setDeskUser] = useState<DeskUser | null>(null)
  const [sessionUserId, setSessionUserId] = useState<string | null>(null)
  const [sessionChecked, setSessionChecked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [authNotice, setAuthNotice] = useState<string | null>(null)
  const resolvedForUidRef = useRef<string | null>(null)
  const signingInRef = useRef(false)

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null)
  }, [])

  useEffect(() => {
    let active = true

    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setSessionUserId(data.session?.user.id ?? null)
        setSessionChecked(true)
      })
      .catch(() => {
        if (!active) return
        setSessionUserId(null)
        setSessionChecked(true)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active || signingInRef.current) return
      const nextUid = nextSession?.user.id ?? null
      setSessionUserId(nextUid)
      if (!nextUid) {
        resolvedForUidRef.current = null
        setDeskUser(null)
        setLoading(false)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!sessionChecked || signingInRef.current) return

    if (!sessionUserId) {
      resolvedForUidRef.current = null
      setDeskUser(null)
      setLoading(false)
      return
    }

    if (resolvedForUidRef.current === sessionUserId) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)

    void resolveDeskUser(sessionUserId)
      .then(async (resolved) => {
        if (cancelled) return
        if (!resolved) {
          resolvedForUidRef.current = null
          setDeskUser(null)
          setSessionUserId(null)
          setAuthNotice(STAFF_ONLY_MESSAGE)
          await supabase.auth.signOut()
        } else {
          resolvedForUidRef.current = sessionUserId
          setDeskUser(resolved)
          setAuthNotice(null)
        }
      })
      .catch(async (err) => {
        if (cancelled) return
        resolvedForUidRef.current = null
        setDeskUser(null)
        setSessionUserId(null)
        setAuthNotice(err instanceof Error ? err.message : STAFF_ONLY_MESSAGE)
        await supabase.auth.signOut()
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [sessionChecked, sessionUserId])

  const signIn = useCallback(async (email: string, password: string): Promise<void> => {
    signingInRef.current = true
    setAuthNotice(null)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error || !data.user) {
        const msg = error?.message ?? ''
        if (/email not confirmed/i.test(msg)) {
          throw new Error(
            'Email not confirmed in Supabase. Open Authentication -> Users and confirm this user first.'
          )
        }
        if (/invalid login credentials/i.test(msg)) {
          throw new Error('Incorrect email or password for this Supabase project.')
        }
        throw new Error(msg || 'Could not sign in with that email and password.')
      }

      let resolved: DeskUser | null = null
      try {
        resolved = await resolveDeskUser(data.user.id)
      } catch (err) {
        resolvedForUidRef.current = null
        setDeskUser(null)
        setSessionUserId(null)
        const message =
          err instanceof Error ? err.message : 'Could not verify staff access.'
        setAuthNotice(message)
        await supabase.auth.signOut()
        throw new Error(message)
      }

      if (!resolved) {
        resolvedForUidRef.current = null
        setDeskUser(null)
        setSessionUserId(null)
        setAuthNotice(STAFF_ONLY_MESSAGE)
        await supabase.auth.signOut()
        throw new Error(STAFF_ONLY_MESSAGE)
      }

      resolvedForUidRef.current = data.user.id
      setSessionUserId(data.user.id)
      setDeskUser(resolved)
      setLoading(false)
    } finally {
      signingInRef.current = false
    }
  }, [])

  const signOut = useCallback(async () => {
    resolvedForUidRef.current = null
    setDeskUser(null)
    setSessionUserId(null)
    setAuthNotice(null)
    await supabase.auth.signOut()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        deskUser,
        loading,
        isAuthenticated: Boolean(deskUser),
        activeRole: deskUser?.role ?? null,
        authNotice,
        clearAuthNotice,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
