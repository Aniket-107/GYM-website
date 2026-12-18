import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../context/useAuth'

export function ProtectedMemberRoute({ children }: { children: ReactNode }) {
  const { authLoading, membershipLoading, isAuthenticated, isAuthorizedMember } = useAuth()
  const location = useLocation()

  if (authLoading || (isAuthenticated && membershipLoading)) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-[#f4f4f4] px-4">
        <div className="border-2 border-[#111111] bg-white px-8 py-6 text-center shadow-[6px_6px_0px_0px_#111111]">
          <Loader2 size={28} className="mx-auto animate-spin text-[#e60000]" />
          <p className="mt-3 font-display text-xl font-bold uppercase tracking-wide text-[#111111]">
            Verifying Membership Access...
          </p>
        </div>
      </section>
    )
  }

  if (!isAuthenticated || !isAuthorizedMember) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}
