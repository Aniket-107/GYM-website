import { ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Card } from '../ui'

export function AccessDenied() {
  const navigate = useNavigate()

  return (
    <div className="max-w-lg mx-auto py-12">
      <Card padding="lg">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-ink bg-sand text-ink">
            <ShieldAlert size={24} aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink">
              You don&apos;t have access to this page
            </h1>
            <p className="mt-2 text-base text-muted">
              Only the gym owner can view Plans, Staff, and Settings. Ask the owner if something here needs an update.
            </p>
            <div className="mt-5">
              <Button variant="primary" onClick={() => navigate('/')}>
                Go to Today
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
