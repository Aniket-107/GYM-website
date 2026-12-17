import { useCallback, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { AddDaysDialog } from '../components/flows/AddDaysDialog'
import { RecordPaymentDialog } from '../components/flows/RecordPaymentDialog'
import { RemoveMemberDialog } from '../components/flows/RemoveMemberDialog'
import { RenewDialog } from '../components/flows/RenewDialog'
import type { MemberSummary } from '../data/types'
import { FlowsContext } from './flowsContextDef'

export function FlowsProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [renewMember, setRenewMember] = useState<MemberSummary | null>(null)
  const [addDaysState, setAddDaysState] = useState<{
    members: MemberSummary[]
    onCompleted?: () => void
  } | null>(null)
  const [paymentMember, setPaymentMember] = useState<MemberSummary | null>(null)
  const [removeState, setRemoveState] = useState<{
    member: MemberSummary
    onRemoved?: () => void
  } | null>(null)

  const openAddMember = useCallback(() => {
    navigate('/members/new')
  }, [navigate])

  const openRenew = useCallback((member: MemberSummary) => setRenewMember(member), [])
  const openAddDays = useCallback(
    (members: MemberSummary[], onCompleted?: () => void) => {
      setAddDaysState({ members, onCompleted })
    },
    []
  )
  const openRecordPayment = useCallback((member: MemberSummary) => setPaymentMember(member), [])
  const openRemoveMember = useCallback((member: MemberSummary, onRemoved?: () => void) => {
    setRemoveState({ member, onRemoved })
  }, [])

  return (
    <FlowsContext.Provider
      value={{
        openAddMember,
        openRenew,
        openAddDays,
        openRecordPayment,
        openRemoveMember,
      }}
    >
      {children}

      <RenewDialog
        member={renewMember}
        open={Boolean(renewMember)}
        onClose={() => setRenewMember(null)}
      />

      <AddDaysDialog
        members={addDaysState?.members ?? []}
        open={Boolean(addDaysState)}
        onClose={() => setAddDaysState(null)}
        onCompleted={addDaysState?.onCompleted}
      />

      <RecordPaymentDialog
        member={paymentMember}
        open={Boolean(paymentMember)}
        onClose={() => setPaymentMember(null)}
      />

      <RemoveMemberDialog
        member={removeState?.member ?? null}
        open={Boolean(removeState)}
        onClose={() => setRemoveState(null)}
        onRemoved={removeState?.onRemoved}
      />
    </FlowsContext.Provider>
  )
}
