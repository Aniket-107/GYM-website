import { useEffect, useState } from 'react'
import { Bell, Save } from 'lucide-react'
import { AccessDenied } from '../components/layout/AccessDenied'
import { useAuth } from '../context/useAuth'
import { useSaveSettings, useSettings } from '../data/hooks'
import { extractPhoneDigits } from '../lib/format'
import {
  Button,
  Card,
  ErrorBanner,
  Input,
  Skeleton,
  Textarea,
  useToast,
} from '../components/ui'

export function SettingsPage() {
  const { activeRole } = useAuth()
  const { showToast } = useToast()
  const settingsQuery = useSettings()
  const saveMutation = useSaveSettings()

  const [gymName, setGymName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (settingsQuery.data) {
      setGymName(settingsQuery.data.gymName)
      setPhone(settingsQuery.data.phone)
      setAddress(settingsQuery.data.address)
    }
  }, [settingsQuery.data])

  if (activeRole !== 'owner') {
    return <AccessDenied />
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (gymName.trim().length < 2) {
      setError('Enter your gym name.')
      return
    }
    if (extractPhoneDigits(phone).length !== 10) {
      setError('Enter a valid 10-digit phone number.')
      return
    }
    if (address.trim().length < 4) {
      setError('Enter your gym address.')
      return
    }
    setError(null)
    try {
      await saveMutation.mutateAsync({ gymName, phone, address })
      showToast({ title: 'Settings saved', tone: 'success' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.')
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
          Settings
        </h1>
        <p className="mt-1 text-base text-muted">
          Basic gym details shown on receipts and reminder timings.
        </p>
      </div>

      {settingsQuery.isError ? (
        <ErrorBanner
          message={
            settingsQuery.error instanceof Error
              ? settingsQuery.error.message
              : 'Could not load settings.'
          }
          onRetry={() => void settingsQuery.refetch()}
        />
      ) : settingsQuery.isLoading ? (
        <Card padding="lg">
          <div className="space-y-4">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </Card>
      ) : (
        <>
          <Card padding="lg">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink mb-4">
              Gym details
            </h2>
            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              {error ? (
                <div role="alert" className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark">
                  {error}
                </div>
              ) : null}

              <Input
                label="Gym name"
                value={gymName}
                onChange={(e) => setGymName(e.target.value)}
              />
              <Input
                label="Front desk phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Textarea
                label="Address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  icon={<Save size={18} />}
                  loading={saveMutation.isPending}
                  className="w-full sm:w-auto"
                >
                  Save settings
                </Button>
              </div>
            </form>
          </Card>

          <Card padding="lg">
            <div className="flex items-start gap-3">
              <Bell size={22} className="text-ink shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
                  Reminders
                </h2>
                <p className="mt-1 text-base text-muted">
                  Members are flagged for reminders before their plan expires on these days:
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {(settingsQuery.data?.reminderDays ?? [7, 3, 1]).map((days) => (
                    <span
                      key={days}
                      className="inline-flex min-h-[44px] items-center border-2 border-ink bg-sand px-4 py-1.5 text-base font-bold text-ink"
                    >
                      {days} {days === 1 ? 'day' : 'days'} before expiry
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
