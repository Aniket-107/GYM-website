import { useAuth } from '../../context/useAuth'
import { useRemoveMember, useRestoreMember } from '../../data/hooks'
import type { MemberSummary } from '../../data/types'
import { ConfirmDialog, useToast } from '../ui'

export interface RemoveMemberDialogProps {
  member: MemberSummary | null
  open: boolean
  onClose: () => void
  onRemoved?: () => void
}

export function RemoveMemberDialog({
  member,
  open,
  onClose,
  onRemoved,
}: RemoveMemberDialogProps) {
  const { deskUser } = useAuth()
  const { showToast } = useToast()
  const removeMutation = useRemoveMember()
  const restoreMutation = useRestoreMember()

  const handleConfirm = async () => {
    if (!member) return
    try {
      await removeMutation.mutateAsync({
        memberId: member.id,
        staffName: deskUser?.name ?? 'Staff',
      })
      showToast({
        title: `${member.name} removed`,
        description: 'Kept in Removed members for 30 days before permanent deletion.',
        tone: 'default',
        onUndo: async () => {
          await restoreMutation.mutateAsync(member.id)
          showToast({ title: `${member.name} restored`, tone: 'success' })
        },
      })
      onClose()
      onRemoved?.()
    } catch (err) {
      showToast({
        title: 'Could not remove member',
        description: err instanceof Error ? err.message : 'Try again.',
        tone: 'error',
      })
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={() => void handleConfirm()}
      loading={removeMutation.isPending}
      title="Remove member"
      message={
        member
          ? `Remove ${member.name}? Their details stay in Removed members for 30 days for review or recovery, then are permanently deleted.`
          : ''
      }
      confirmLabel="Remove member"
      cancelLabel="Keep member"
      tone="danger"
    />
  )
}
