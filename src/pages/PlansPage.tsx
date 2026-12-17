import { useState } from 'react'
import { Check, Edit3, Plus, Trash2 } from 'lucide-react'
import { AccessDenied } from '../components/layout/AccessDenied'
import { useAuth } from '../context/useAuth'
import { useDeletePlan, usePlans, useSavePlan } from '../data/hooks'
import type { Plan } from '../data/types'
import { cn } from '../lib/cn'
import { formatINR } from '../lib/format'
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Input,
  SidePanel,
  SkeletonCardList,
  Textarea,
  useToast,
} from '../components/ui'

export function PlansPage() {
  const { activeRole } = useAuth()
  const { showToast } = useToast()
  const plansQuery = usePlans(false)
  const savePlanMutation = useSavePlan()
  const deletePlanMutation = useDeletePlan()

  const [panelOpen, setPanelOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null)
  const [editingPlanId, setEditingPlanId] = useState<string | undefined>(undefined)
  const [name, setName] = useState('')
  const [priceText, setPriceText] = useState('')
  const [durationText, setDurationText] = useState('')
  const [periodLabel, setPeriodLabel] = useState('/ month')
  const [featuresText, setFeaturesText] = useState('')
  const [active, setActive] = useState(true)
  const [formError, setFormError] = useState<string | null>(null)

  if (activeRole !== 'owner') {
    return <AccessDenied />
  }

  const plans = plansQuery.data ?? []

  const openAdd = () => {
    setEditingPlanId(undefined)
    setName('')
    setPriceText('2799')
    setDurationText('30')
    setPeriodLabel('/ month')
    setFeaturesText('')
    setActive(true)
    setFormError(null)
    setPanelOpen(true)
  }

  const openEdit = (plan: Plan) => {
    setEditingPlanId(plan.id)
    setName(plan.name)
    setPriceText(String(plan.price))
    setDurationText(String(plan.durationDays))
    setPeriodLabel(plan.periodLabel)
    setFeaturesText(plan.features.join('\n'))
    setActive(plan.active)
    setFormError(null)
    setPanelOpen(true)
  }

  const handleToggleActive = async (plan: Plan) => {
    try {
      await savePlanMutation.mutateAsync({
        id: plan.id,
        name: plan.name,
        price: plan.price,
        durationDays: plan.durationDays,
        periodLabel: plan.periodLabel,
        features: plan.features,
        active: !plan.active,
      })
      showToast({
        title: `${plan.name} ${!plan.active ? 'activated' : 'hidden from new renewals'}`,
        tone: 'default',
      })
    } catch (err) {
      showToast({
        title: 'Could not update plan',
        description: err instanceof Error ? err.message : 'Try again.',
        tone: 'error',
      })
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const price = Number(priceText)
    const durationDays = Number(durationText)
    if (name.trim().length < 2) {
      setFormError('Enter a plan name.')
      return
    }
    if (Number.isNaN(price) || price < 0) {
      setFormError('Enter a valid price in ₹ (0 for free).')
      return
    }
    if (Number.isNaN(durationDays) || durationDays < 1) {
      setFormError('Duration must be at least 1 day.')
      return
    }
    setFormError(null)

    try {
      await savePlanMutation.mutateAsync({
        id: editingPlanId,
        name,
        price: Math.round(price),
        durationDays: Math.round(durationDays),
        periodLabel,
        features: featuresText.split('\n'),
        active,
      })
      showToast({
        title: editingPlanId ? `${name} updated` : `${name} plan added`,
        tone: 'success',
      })
      setPanelOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save plan.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const target = deleteTarget
    try {
      await deletePlanMutation.mutateAsync(target.id)
      setDeleteTarget(null)
      showToast({
        title: `${target.name} plan deleted`,
        tone: 'default',
      })
    } catch (err) {
      setDeleteTarget(null)
      showToast({
        title: 'Could not delete plan',
        description: err instanceof Error ? err.message : 'Try setting it Inactive instead.',
        tone: 'error',
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
            Plans
          </h1>
          <p className="mt-1 text-base text-muted">
            Membership plans shown when staff renew or onboard members.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus size={18} />}
          onClick={openAdd}
          className="w-full sm:w-auto"
        >
          Add plan
        </Button>
      </div>

      {plansQuery.isError ? (
        <ErrorBanner
          message={
            plansQuery.error instanceof Error ? plansQuery.error.message : 'Could not load plans.'
          }
          onRetry={() => void plansQuery.refetch()}
        />
      ) : plansQuery.isLoading ? (
        <SkeletonCardList rows={3} />
      ) : plans.length === 0 ? (
        <EmptyState
          title="No plans yet"
          description="Add your first membership plan."
          action={
            <Button variant="primary" icon={<Plus size={18} />} onClick={openAdd}>
              Add plan
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              padding="lg"
              className={cn(
                'flex flex-col justify-between gap-5',
                !plan.active && 'opacity-75 bg-bg'
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-3xl font-extrabold uppercase text-ink leading-none">
                      {plan.name}
                    </h2>
                    <p className="mt-1 text-[14px] font-semibold text-muted">
                      {plan.durationDays} days
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={plan.active}
                    aria-label={`Toggle ${plan.name} active`}
                    onClick={() => void handleToggleActive(plan)}
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-2 border-2 px-3 py-1.5 text-[14px] font-bold cursor-pointer transition-colors',
                      plan.active
                        ? 'border-[#166534] bg-[#dcfce7] text-[#14532d]'
                        : 'border-muted bg-sand text-[#333333]'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-3 w-3 border border-ink',
                        plan.active ? 'bg-[#166534]' : 'bg-white'
                      )}
                    />
                    <span>{plan.active ? 'Active' : 'Inactive'}</span>
                  </button>
                </div>

                <div className="mt-4 pb-4 border-b border-line">
                  <span className="font-display text-4xl font-extrabold text-ink">
                    {plan.price === 0 ? 'Free' : formatINR(plan.price)}
                  </span>
                  <span className="ml-2 text-[15px] text-muted">{plan.periodLabel}</span>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-base text-ink">
                      <Check size={18} className="text-ink shrink-0 mt-1" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  fullWidth
                  icon={<Edit3 size={16} />}
                  onClick={() => openEdit(plan)}
                >
                  Edit plan
                </Button>
                <Button
                  variant="outline"
                  icon={<Trash2 size={16} />}
                  onClick={() => setDeleteTarget(plan)}
                  className="text-brand-dark border-brand shrink-0"
                  aria-label={`Delete ${plan.name}`}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title={editingPlanId ? 'Edit plan' : 'Add plan'}
        disableClose={savePlanMutation.isPending}
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          {formError ? (
            <div role="alert" className="border-2 border-brand bg-brand-light/60 p-3 text-[15px] font-semibold text-brand-dark">
              {formError}
            </div>
          ) : null}

          <Input
            label="Plan name"
            placeholder="e.g. Pro"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Price (₹)"
              type="number"
              inputMode="numeric"
              min={0}
              value={priceText}
              onChange={(e) => setPriceText(e.target.value)}
            />
            <Input
              label="Duration (days)"
              type="number"
              inputMode="numeric"
              min={1}
              value={durationText}
              onChange={(e) => setDurationText(e.target.value)}
            />
          </div>

          <Input
            label="Period label"
            placeholder="/ month or 14-day trial"
            value={periodLabel}
            onChange={(e) => setPeriodLabel(e.target.value)}
          />

          <Textarea
            label="Features (one per line)"
            rows={4}
            placeholder="Personalized training&#10;Nutrition coaching"
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
          />

          <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-5 w-5 accent-ink cursor-pointer"
            />
            <span className="text-base font-semibold text-ink">
              Active (available when renewing members)
            </span>
          </label>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={savePlanMutation.isPending}
            >
              Save plan
            </Button>
            <Button
              variant="secondary"
              onClick={() => setPanelOpen(false)}
              disabled={savePlanMutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </SidePanel>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        loading={deletePlanMutation.isPending}
        title="Delete plan"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Existing member histories and receipts keep the plan name (${deleteTarget.name}).`
            : ''
        }
        confirmLabel="Delete plan"
        cancelLabel="Keep plan"
        tone="danger"
      />
    </div>
  )
}
