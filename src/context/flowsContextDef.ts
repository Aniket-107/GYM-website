import { createContext } from 'react'
import type { MemberSummary } from '../data/types'

export interface FlowsContextValue {
  openAddMember: () => void
  openRenew: (member: MemberSummary) => void
  openAddDays: (members: MemberSummary[], onCompleted?: () => void) => void
  openRecordPayment: (member: MemberSummary) => void
  openRemoveMember: (member: MemberSummary, onRemoved?: () => void) => void
}

export const FlowsContext = createContext<FlowsContextValue | null>(null)
