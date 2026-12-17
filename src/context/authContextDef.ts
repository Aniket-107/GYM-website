import { createContext } from 'react'
import type { StaffRole, StaffUser } from '../data/types'

export type DeskUser = Omit<StaffUser, 'lastActive'>

export interface AuthContextValue {
  deskUser: DeskUser | null
  loading: boolean
  isAuthenticated: boolean
  activeRole: StaffRole | null
  authNotice: string | null
  clearAuthNotice: () => void
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
