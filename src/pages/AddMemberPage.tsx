import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { useFlows } from '../context/useFlows'
import { useAddMember, useMember } from '../data/hooks'
import type { AddMemberResult } from '../data/types'
import { formatDisplayDate } from '../lib/dates'
import { extractPhoneDigits } from '../lib/format'
import { Button, Card, Input, Textarea, useToast } from '../components/ui'

const addMemberSchema = z.object({
  name: z.string().trim().min(2, 'Enter the member name (at least 2 letters).'),
  phone: z
    .string()
    .trim()
    .refine((val) => extractPhoneDigits(val).length === 10, {
      message: 'Enter a valid 10-digit Indian mobile number.',
    }),
  email: z.string().trim().email('Enter a valid email address.'),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z
    .string()
    .optional()
    .refine((val) => !val?.trim() || extractPhoneDigits(val).length === 10, {
      message: 'Enter a 10-digit emergency phone number, or leave it blank.',
    }),
  note: z.string().optional(),
})

type AddMemberFormValues = z.infer<typeof addMemberSchema>

export function AddMemberPage() {
  const navigate = useNavigate()
  const { deskUser, activeRole } = useAuth()
  const { openRenew } = useFlows()
  const { showToast } = useToast()
  const addMemberMutation = useAddMember()

  const [showMore, setShowMore] = useState(false)
  const [createdResult, setCreatedResult] = useState<AddMemberResult | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  const liveMemberQuery = useMember(createdResult?.member.id)
  const displayMember = liveMemberQuery.data?.member ?? createdResult?.member ?? null

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddMemberFormValues>({
    resolver: zodResolver(addMemberSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      note: '',
    },
  })

  const addedByName = deskUser?.name ?? 'Staff'
  const addedByRole = activeRole === 'owner' ? 'Owner' : 'Staff'

  const onSubmit = async (values: AddMemberFormValues) => {
    setServerError(null)
    try {
      const result = await addMemberMutation.mutateAsync({
        input: {
          name: values.name,
          phone: values.phone,
          email: values.email,
          emergencyContactName: values.emergencyContactName,
          emergencyContactPhone: values.emergencyContactPhone,
          note: values.note,
        },
        staffName: addedByName,
      })
      setCreatedResult(result)
      showToast({
        title: `${result.member.name} added`,
        tone: 'success',
      })
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not add member. Try again.')
    }
  }

  const handleAddAnother = () => {
    setCreatedResult(null)
    setShowMore(false)
    setServerError(null)
    reset()
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <Link
          to="/members"
          className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-ink hover:text-brand"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back to members</span>
        </Link>
      </div>

      <div>
        <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
          {createdResult ? 'Member added' : 'Add member'}
        </h1>
        <p className="mt-1 text-base text-muted">
          {createdResult
            ? `${displayMember?.name ?? 'Member'} was saved to your gym directory.`
            : 'Only name, phone and email are required.'}
        </p>
      </div>

      {createdResult && displayMember ? (
        <Card padding="lg" className="space-y-5">
          <div className="border-2 border-[#166534] bg-[#dcfce7] p-4 flex items-start gap-3">
            <CheckCircle2 size={24} className="text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-lg font-bold text-[#14532d]">
                {displayMember.name} successfully added
              </p>
              <p className="text-[15px] text-[#14532d]">
                {displayMember.currentMembership
                  ? `Active plan: ${displayMember.planName} · Valid until ${formatDisplayDate(displayMember.endDate)}`
                  : `Added by ${addedByName} (${addedByRole})`}
              </p>
            </div>
          </div>

          <div className="border border-line bg-bg px-4 py-3 text-[15px] text-muted flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              <strong className="text-ink">{displayMember.phone}</strong> · {displayMember.email}
            </span>
            {displayMember.currentMembership ? (
              <span className="font-semibold text-[#166534]">Plan assigned</span>
            ) : (
              <span>No plan assigned yet</span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
            <Button
              variant="primary"
              size="lg"
              icon={<UserPlus size={18} />}
              onClick={handleAddAnother}
            >
              Add another member
            </Button>
            {!displayMember.currentMembership ? (
              <Button
                variant="secondary"
                icon={<RefreshCw size={17} />}
                onClick={() => openRenew(displayMember)}
              >
                Assign a plan
              </Button>
            ) : null}
            <Button
              variant="secondary"
              icon={<Users size={17} />}
              onClick={() => navigate(`/members/${displayMember.id}`)}
            >
              Open profile &amp; receipts
            </Button>
            <Button variant="outline" onClick={() => navigate('/members')}>
              View all members
            </Button>
          </div>
        </Card>
      ) : (
        <Card padding="lg">
          <div className="mb-4 border-2 border-ink bg-bg px-3.5 py-2.5 flex items-center gap-2 text-[15px]">
            <UserCheck size={18} className="shrink-0 text-ink" aria-hidden="true" />
            <span>
              Adding as <strong>{addedByName}</strong> ({addedByRole})
            </span>
          </div>

          <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4" noValidate>
            {serverError ? (
              <div
                role="alert"
                className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark"
              >
                {serverError}
              </div>
            ) : null}

            <Input
              label="Full name"
              placeholder="e.g. Rohan Sharma"
              autoComplete="name"
              error={errors.name?.message}
              {...register('name')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone number"
                type="tel"
                inputMode="tel"
                placeholder="+91 98765 43210"
                autoComplete="tel"
                error={errors.phone?.message}
                {...register('phone')}
              />

              <Input
                label="Email address"
                type="email"
                inputMode="email"
                placeholder="rohan@example.com"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className="border-t border-line pt-3">
              <button
                type="button"
                onClick={() => setShowMore((prev) => !prev)}
                aria-expanded={showMore}
                className="inline-flex min-h-[44px] w-full items-center justify-between px-2 py-2 text-base font-bold text-ink hover:bg-sand cursor-pointer"
              >
                <span>More details (optional)</span>
                {showMore ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>

              {showMore ? (
                <div className="mt-3 space-y-4 border-l-2 border-ink pl-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Emergency contact name"
                      placeholder="Parent or spouse name"
                      error={errors.emergencyContactName?.message}
                      {...register('emergencyContactName')}
                    />
                    <Input
                      label="Emergency contact phone"
                      type="tel"
                      inputMode="tel"
                      placeholder="+91 98765 43211"
                      error={errors.emergencyContactPhone?.message}
                      {...register('emergencyContactPhone')}
                    />
                  </div>
                  <Textarea
                    label="Staff note"
                    placeholder="Any training preference or medical note"
                    rows={3}
                    {...register('note')}
                  />
                </div>
              ) : null}
            </div>

            <div className="pt-3 flex flex-col sm:flex-row gap-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={addMemberMutation.isPending}
                icon={<UserPlus size={18} />}
              >
                Add member
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/members')}
                disabled={addMemberMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
