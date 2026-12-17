import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { useAddDays, useBulkAddDays, useUndoAdjustment } from '../../data/hooks'
import type { MemberSummary } from '../../data/types'
import { addDaysToISO, diffCalendarDays, formatDisplayDate } from '../../lib/dates'
import { Button, Chip, Dialog, Input, Stepper, useToast } from '../ui'

const QUICK_DAYS = [7, 10, 15, 30, -1]
const QUICK_REASONS = ['Free bonus days', 'Pause compensation', 'Correction']

export interface AddDaysDialogProps {
  members: MemberSummary[]
  open: boolean
  onClose: () => void
  onCompleted?: () => void
}

export function AddDaysDialog({ members, open, onClose, onCompleted }: AddDaysDialogProps) {
  const { deskUser } = useAuth()
  const { showToast } = useToast()
  const addDaysMutation = useAddDays()
  const bulkMutation = useBulkAddDays()
  const undoMutation = useUndoAdjustment()

  const [days, setDays] = useState<number>(10)
  const [reason, setReason] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  const isBulk = members.length > 1
  const singleMember = members.length === 1 ? members[0] : null

  useEffect(() => {
    if (open) {
      setDays(10)
      setReason('')
      setError(null)
    }
  }, [open])

  const previewInfo = useMemo(() => {
    if (!singleMember || !singleMember.endDate || !singleMember.startDate) {
      return null
    }
    const nextEnd = addDaysToISO(singleMember.endDate, days)
    const beforeStart = diffCalendarDays(nextEnd, singleMember.startDate) < 0
    return {
      currentEnd: singleMember.endDate,
      nextEnd,
      beforeStart,
      startDate: singleMember.startDate,
    }
  }, [singleMember, days])

  const noPlanError =
    singleMember && !singleMember.endDate
      ? 'This member has no plan yet. Use Renew to choose a plan first.'
      : null

  const isSaving = addDaysMutation.isPending || bulkMutation.isPending

  const canSave =
    days !== 0 &&
    reason.trim().length > 0 &&
    !noPlanError &&
    !(previewInfo?.beforeStart ?? false) &&
    !isSaving

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reason.trim()) {
      setError('Please enter a reason.')
      return
    }
    if (days === 0) {
      setError('Choose at least 1 day to add or subtract.')
      return
    }
    setError(null)

    try {
      const staffName = deskUser?.name ?? 'Staff'
      if (isBulk) {
        const res = await bulkMutation.mutateAsync({
          memberIds: members.map((m) => m.id),
          days,
          reason,
          staffName,
        })
        showToast({
          title: `Updated ${res.updatedCount} member${res.updatedCount === 1 ? '' : 's'} (${days > 0 ? `+${days}` : days} days)`,
          description:
            res.skippedNames.length > 0
              ? `Skipped: ${res.skippedNames.join(', ')}`
              : reason,
          tone: 'success',
          onUndo: async () => {
            for (const adjId of res.adjustmentIds) {
              await undoMutation.mutateAsync(adjId)
            }
            showToast({ title: 'Days change undone', tone: 'default' })
          },
        })
      } else if (singleMember) {
        const res = await addDaysMutation.mutateAsync({
          memberId: singleMember.id,
          days,
          reason,
          staffName,
        })
        showToast({
          title: `${days > 0 ? `+${days}` : days} days for ${singleMember.name}`,
          description: `New end date: ${formatDisplayDate(res.adjustment.newEndDate)}`,
          tone: 'success',
          onUndo: async () => {
            await undoMutation.mutateAsync(res.adjustment.id)
            showToast({
              title: `Restored ${singleMember.name} to ${formatDisplayDate(res.adjustment.previousEndDate)}`,
              tone: 'default',
            })
          },
        })
      }
      onCompleted?.()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update days.')
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isBulk ? `Add days to ${members.length} members` : `Add days — ${singleMember?.name ?? ''}`}
      subtitle={isBulk ? 'Applies to every selected member with an active or expired plan.' : undefined}
      disableClose={isSaving}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {error || noPlanError ? (
          <div role="alert" className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark">
            {noPlanError ?? error}
          </div>
        ) : null}

        <div>
          <p className="mb-2 text-[15px] font-semibold text-ink">Days to add or subtract</p>
          <Stepper value={days} onChange={setDays} label="days" />
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_DAYS.map((preset) => (
              <Chip
                key={preset}
                active={days === preset}
                onClick={() => setDays(preset)}
              >
                {preset > 0 ? `+${preset}` : preset}
              </Chip>
            ))}
          </div>
        </div>

        {previewInfo ? (
          <div
            className={
              previewInfo.beforeStart
                ? 'border-2 border-brand bg-brand-light/60 p-3.5'
                : 'border-2 border-ink bg-sand p-3.5'
            }
          >
            <p className="text-[14px] font-bold uppercase tracking-wider text-muted">
              End date preview
            </p>
            <p className="mt-1 text-lg font-bold text-ink">
              Ends on {formatDisplayDate(previewInfo.currentEnd)} →{' '}
              <span className={previewInfo.beforeStart ? 'text-brand-dark' : 'text-ink'}>
                {formatDisplayDate(previewInfo.nextEnd)}
              </span>
            </p>
            {previewInfo.beforeStart ? (
              <p className="mt-1 text-[14px] font-semibold text-brand-dark">
                Cannot be earlier than plan start date ({formatDisplayDate(previewInfo.startDate)}).
              </p>
            ) : null}
          </div>
        ) : null}

        <div>
          <Input
            label="Reason (required)"
            placeholder="Why are you changing the days?"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
              if (error) setError(null)
            }}
          />
          <div className="mt-2.5 flex flex-wrap gap-2">
            {QUICK_REASONS.map((suggestion) => (
              <Chip
                key={suggestion}
                active={reason === suggestion}
                onClick={() => {
                  setReason(suggestion)
                  if (error) setError(null)
                }}
              >
                {suggestion}
              </Chip>
            ))}
          </div>
        </div>

        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!canSave} loading={isSaving}>
            Save days
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
