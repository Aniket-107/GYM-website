type LogoProps = {
  inverted?: boolean
  className?: string
}

export function Logo({ inverted = false, className = '' }: LogoProps) {
  return (
    <a href="#top" className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Vitalize home">
      <span
        className={`grid h-8 w-8 place-items-center rounded-lg ${
          inverted ? 'bg-teal text-navy' : 'bg-navy text-teal'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <path d="M4.2 5h4.1L12 14.6 15.7 5h4.1l-6 14h-3.6L4.2 5z" />
        </svg>
      </span>
      <span
        className={`font-display text-[1.35rem] font-bold tracking-[0.18em] ${
          inverted ? 'text-white' : 'text-navy'
        }`}
      >
        VITALIZE
      </span>
    </a>
  )
}
