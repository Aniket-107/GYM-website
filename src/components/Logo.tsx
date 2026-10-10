
type LogoProps = {
  inverted?: boolean
  className?: string
}

export function Logo({ inverted = false, className = '' }: LogoProps) {
  return (
    <a href="#top" className={`group inline-flex items-center gap-2.5 transition-transform duration-300 hover:scale-105 ${className}`} aria-label="Diamond Pro gym home">
      <span
        className={`font-display text-[1.2rem] sm:text-[1.5rem] font-black tracking-tight uppercase transition-colors duration-300 ${
          inverted ? 'text-white group-hover:text-[#e60000]' : 'text-navy group-hover:text-[#e60000]'
        }`}
      >
        Diamond Pro Gym
      </span>
    </a>
  )
}
