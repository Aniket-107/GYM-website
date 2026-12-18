import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Save,
  Shield,
  User,
  X,
} from 'lucide-react'
import type { MemberProfile, MembershipInfo } from '../../data/memberData'

interface SaveProfileResult {
  ok: boolean
  error?: string
  message?: string
}

interface ProfileSectionProps {
  member: MemberProfile
  membership: MembershipInfo
  onSaveProfile: (updates: { name: string; phone: string }) => Promise<SaveProfileResult>
}

export function ProfileSection({ member, membership, onSaveProfile }: ProfileSectionProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [nameInput, setNameInput] = useState(member.name)
  const [phoneInput, setPhoneInput] = useState(member.phone === 'Not provided' ? '' : member.phone)
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const handleStartEdit = () => {
    setNameInput(member.name)
    setPhoneInput(member.phone === 'Not provided' ? '' : member.phone)
    setSavedNotice(null)
    setSaveError(null)
    setIsEditing(true)
  }

  const handleCancel = () => {
    setNameInput(member.name)
    setPhoneInput(member.phone === 'Not provided' ? '' : member.phone)
    setSaveError(null)
    setIsEditing(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaveError(null)
    setSavedNotice(null)

    const trimmedName = nameInput.trim()
    const trimmedPhone = phoneInput.trim()

    if (trimmedName.length < 2) {
      setSaveError('Full name must be at least 2 characters.')
      return
    }
    if (trimmedPhone.length < 7) {
      setSaveError('Please enter a valid phone number.')
      return
    }

    setSaving(true)
    try {
      const result = await onSaveProfile({
        name: trimmedName,
        phone: trimmedPhone,
      })

      if (!result.ok) {
        setSaveError(result.error ?? 'Failed to update your profile. Please try again.')
        return
      }

      setIsEditing(false)
      setSavedNotice(result.message ?? 'Your profile has been updated successfully.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {savedNotice && (
        <div className="flex items-center justify-between border-2 border-[#111111] bg-[#ffb703] px-4 py-3 text-sm font-bold text-[#111111] shadow-[4px_4px_0px_0px_#111111]">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {savedNotice}
          </span>
          <button
            type="button"
            onClick={() => setSavedNotice(null)}
            aria-label="Dismiss saved notice"
            className="p-1 hover:bg-black/10 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        {/* Left Identity Card */}
        <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex flex-col items-center text-center border-b border-[#cccccc] pb-5 sm:pb-6">
            <div className="grid h-20 w-20 sm:h-24 sm:w-24 place-items-center border-2 border-[#111111] bg-[#111111] font-display text-3xl sm:text-4xl font-bold text-white shadow-[4px_4px_0px_0px_#e60000]">
              {member.avatarInitials}
            </div>
            <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111] break-words max-w-full">
              {member.name}
            </h2>
            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-[#e60000]">
              {member.id} · {membership.planName}
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 border border-[#111111] bg-[#ffb703] px-3 py-1 text-xs font-bold uppercase text-[#111111]">
              <Shield size={13} /> Member Since {member.joinDate}
            </span>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Mail size={16} className="shrink-0 text-[#e60000]" />
              <div className="min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Email Address
                </dt>
                <dd className="truncate font-semibold text-[#111111]">{member.email}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={16} className="shrink-0 text-[#e60000]" />
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Phone Number
                </dt>
                <dd className="font-semibold text-[#111111]">{member.phone}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User size={16} className="shrink-0 text-[#e60000]" />
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Assigned Coach
                </dt>
                <dd className="font-semibold text-[#111111]">{member.assignedCoach}</dd>
              </div>
            </div>
          </dl>
        </section>

        {/* Right Profile Info / Edit Form */}
        <section className="border-2 border-[#111111] bg-white p-4 sm:p-6 shadow-[4px_4px_0px_0px_#111111]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e60000]">
                Account Details
              </p>
              <h3 className="mt-0.5 font-display text-xl sm:text-2xl font-bold uppercase text-[#111111]">
                {isEditing ? 'Edit Profile Information' : 'Member Profile'}
              </h3>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex min-h-[42px] w-full sm:w-auto items-center justify-center gap-2 border-2 border-[#111111] bg-[#e60000] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-[3px_3px_0px_0px_#111111] hover:bg-[#b30000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer"
              >
                <Pencil size={14} />
                Edit Profile
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {saveError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 border-2 border-[#111111] bg-[#e60000]/10 p-3 text-xs font-semibold text-[#111111]"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#e60000]" />
                  <span>{saveError}</span>
                </div>
              )}

              <p className="text-xs text-[#666666]">
                You can update your display name and contact phone number below. To change your
                registered email or membership plan, please contact the gym front desk.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="mt-1.5 w-full border-2 border-[#111111] bg-[#f4f4f4] px-3 py-2 text-sm font-medium text-[#111111] outline-none focus:border-[#e60000] focus:bg-white"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    Phone Number *
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="mt-1.5 w-full border-2 border-[#111111] bg-[#f4f4f4] px-3 py-2 text-sm font-medium text-[#111111] outline-none focus:border-[#e60000] focus:bg-white"
                  />
                </label>

                <div className="border border-[#cccccc] bg-[#f4f4f4] p-3 sm:col-span-2 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                    Registered Email (Read-Only)
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#666666] break-all">{member.email}</p>
                </div>
              </div>

              <div className="mt-2 flex flex-col sm:flex-row flex-wrap gap-3 border-t border-[#cccccc] pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 border-2 border-[#111111] bg-[#e60000] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white shadow-[3px_3px_0px_0px_#111111] hover:bg-[#b30000] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={14} />
                      Save Changes
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCancel}
                  className="min-h-[44px] w-full sm:w-auto border-2 border-[#111111] bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#111111] hover:bg-[#f4f4f4] disabled:opacity-60 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="border border-[#111111] bg-[#f4f4f4] p-3.5 min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Full Name
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#111111] break-words">{member.name}</dd>
              </div>
              <div className="border border-[#111111] bg-[#f4f4f4] p-3.5 min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Phone Number
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#111111] break-words">{member.phone}</dd>
              </div>
              <div className="border border-[#111111] bg-[#f4f4f4] p-3.5 sm:col-span-2 min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Registered Email
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#111111] break-all">{member.email}</dd>
              </div>
              <div className="border border-[#111111] bg-[#f4f4f4] p-3.5">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Membership Plan
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#111111]">{membership.planName}</dd>
              </div>
              <div className="border border-[#111111] bg-[#f4f4f4] p-3.5">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Preferred Training Shift
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#111111]">{member.preferredShift}</dd>
              </div>
              <div className="border border-[#111111] bg-[#f4f4f4] p-3.5 sm:col-span-2">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                  Primary Fitness Goal
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#111111]">{member.fitnessGoal}</dd>
              </div>
            </dl>
          )}
        </section>
      </div>
    </div>
  )
}
