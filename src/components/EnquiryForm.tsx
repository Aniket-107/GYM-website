import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { cn } from '../lib/cn'

interface EnquiryFormProps {
  planId?: string | null
  planName?: string
  dark?: boolean
  submitLabel?: string
  defaultMessage?: string
}

export function EnquiryForm({
  planId = null,
  planName,
  dark = false,
  submitLabel = 'Submit Enquiry',
  defaultMessage = '',
}: EnquiryFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState(
    defaultMessage || (planName ? `I would like to enquire about the ${planName} plan.` : ''),
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitted(false)

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedPhone = phone.trim()
    const trimmedMessage = message.trim()

    if (!trimmedName || !trimmedEmail || !trimmedPhone) {
      setError('Please fill in your name, email address, and phone number.')
      return
    }

    setSubmitting(true)
    try {
      const payload: {
        name: string
        email: string
        phone: string
        message: string | null
        plan_id?: string
      } = {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        message: trimmedMessage || null,
      }

      if (planId) {
        payload.plan_id = planId
      }

      const { error: insertError } = await supabase.from('enquiries').insert(payload)

      if (insertError) {
        setError(`Unable to submit enquiry: ${insertError.message}`)
        return
      }

      setSubmitted(true)
      setName('')
      setEmail('')
      setPhone('')
      setMessage(planName ? `I would like to enquire about the ${planName} plan.` : '')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Network error while submitting your enquiry. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div
        className={cn(
          'rounded-2xl border p-5 text-left',
          dark
            ? 'border-white/15 bg-white/10 text-white'
            : 'border-emerald-200 bg-emerald-50 text-emerald-900',
        )}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            size={20}
            className={cn('mt-0.5 shrink-0', dark ? 'text-[#ffb703]' : 'text-emerald-600')}
          />
          <div>
            <p className="font-bold text-sm">Enquiry Submitted Successfully</p>
            <p className={cn('mt-1 text-xs leading-relaxed', dark ? 'text-white/80' : 'text-emerald-800')}>
              Thank you! Our Diamond Pro Gym team has received your enquiry and will contact you
              shortly.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className={cn(
                'mt-3 text-xs font-bold uppercase tracking-wider underline cursor-pointer',
                dark ? 'text-[#ffb703]' : 'text-navy',
              )}
            >
              Send Another Enquiry
            </button>
          </div>
        </div>
      </div>
    )
  }

  const inputClass = cn(
    'w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors',
    dark
      ? 'border-white/15 bg-white/10 text-white placeholder:text-white/45 focus:border-[#e60000]'
      : 'border-line bg-cream text-navy placeholder:text-muted focus:border-teal focus:bg-white',
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
      {error && (
        <div
          role="alert"
          className={cn(
            'flex items-start gap-2 rounded-xl border p-3 text-xs font-medium',
            dark
              ? 'border-[#e60000]/60 bg-[#e60000]/20 text-white'
              : 'border-red-200 bg-red-50 text-red-800',
          )}
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-[#e60000]" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label
          className={cn(
            'mb-1 block text-xs font-semibold uppercase tracking-wider',
            dark ? 'text-white/80' : 'text-navy',
          )}
        >
          Full Name *
        </label>
        <input
          type="text"
          required
          placeholder="Your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label
          className={cn(
            'mb-1 block text-xs font-semibold uppercase tracking-wider',
            dark ? 'text-white/80' : 'text-navy',
          )}
        >
          Email Address *
        </label>
        <input
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label
          className={cn(
            'mb-1 block text-xs font-semibold uppercase tracking-wider',
            dark ? 'text-white/80' : 'text-navy',
          )}
        >
          Phone Number *
        </label>
        <input
          type="tel"
          required
          placeholder="+91 98000 00000"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label
          className={cn(
            'mb-1 block text-xs font-semibold uppercase tracking-wider',
            dark ? 'text-white/80' : 'text-navy',
          )}
        >
          Message
        </label>
        <textarea
          rows={3}
          placeholder="Questions about timings, coaching, or joining..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={cn(inputClass, 'resize-none')}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn-shine flex w-full h-12 items-center justify-center gap-2 rounded-full bg-[#e60000] text-sm font-bold uppercase tracking-wider text-white transition-all hover:bg-[#b30000] active:scale-95 disabled:opacity-60 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send size={15} />
            {submitLabel}
          </>
        )}
      </button>
    </form>
  )
}
